# Interview walkthrough: External API Integration & Aggregation

Use this as a spoken walkthrough. Start with the 60-second pitch, then go file-by-file if they want depth.

## 60-second pitch

I built an ASP.NET Core 8 BFF that takes a user ID, calls JSONPlaceholder, and returns one aggregated payload: profile + posts + todos.

The frontend never talks to JSONPlaceholder. It calls `GET /api/users/{id}`. A service uses a typed `HttpClient` from `IHttpClientFactory` (10s timeout). External JSON is deserialized into internal models, then mapped to DTOs so JSONPlaceholder’s shape cannot leak.

I fetch the user first. If that is 404, I stop. Posts and todos have no dependency on each other, so those two calls run in parallel with `Task.WhenAll`.

If JSONPlaceholder is down, times out, or returns garbage JSON, the API does not crash. It returns 503 / 504 / 502 with `{ message }`. The Next.js page shows that message, plus skeletons and empty states.

**Fallback I chose:** fail closed with a clear error, not cache or partial data. I would rather show “the upstream API is unavailable” than a profile that looks complete but is missing posts.

---

## JSONPlaceholder (say this if they ask “did you investigate?”)

| Resource | URL | Relationship |
|---|---|---|
| Users | `/users/{id}` | Root. 10 fake users. Missing ID → 404. |
| Posts | `/posts?userId={id}` | Many posts per user (`userId`). |
| Comments | `/comments?postId={id}` or `/posts/{id}/comments` | Belong to a **post**, not directly to a user. |
| Todos | `/todos?userId={id}` | Many todos per user (`userId`). |

I did not aggregate comments. That would be one extra call per post (N+1). The brief asks for user + posts + todos.

Query endpoints return `[]` for unknown `userId`, not 404. That is why I resolve the user first: empty posts must not look like “user exists, they just have no posts.”

---

## Request flow

```
Browser (Next.js)
  GET http://localhost:5214/api/users/2
        │
        ▼
UsersController.GetUser(2)          ← HTTP only: status codes + error body
        │
        ▼
JsonPlaceholderService.GetUserDetailsAsync(2)
        │
        ├─ GET /users/2              (must succeed)
        │     404 → return null → controller 404
        │
        ├─ GET /posts?userId=2  ┐
        │                       ├─ Task.WhenAll (parallel)
        └─ GET /todos?userId=2  ┘
                │
                ▼
        Map User/Post/Todo → UserDetailsDto / PostDto / TodoDto
                │
                ▼
        JSON to frontend (camelCase)
```

Latency: `T(user) + max(T(posts), T(todos))`, not the sum of all three.

---

## Architecture (what to draw on a whiteboard)

Four layers, matching the comments in `Program.cs`:

1. **Controller** — HTTP in/out. No `HttpClient`.
2. **Service** — talk to JSONPlaceholder, parallelize, map to DTOs.
3. **Models** — JSONPlaceholder deserialization only.
4. **DTOs** — public contract the frontend is typed against.

---

## Backend files

### `UserAggregationApi.csproj`

Project file. Targets **net8.0** (the brief). Nullable and implicit usings on. Swashbuckle for Swagger so you can demo `GET /api/users/2` without the UI.

### `Program.cs` — composition root

This is where the app is wired. Nothing business-related lives here.

- `AddControllers()` — attribute routing (`UsersController`).
- CORS `Frontend` for `http://localhost:3000` — the browser would otherwise block the Next app.
- `AddHttpClient<IJsonPlaceholderService, JsonPlaceholderService>(...)` — this **is** `IHttpClientFactory`. It registers a **typed client**: ASP.NET creates `JsonPlaceholderService` and injects a configured `HttpClient`.
  - `BaseAddress` = `https://jsonplaceholder.typicode.com/`
  - `Timeout` = 10 seconds → `TaskCanceledException` on hang
- Why factory, not `new HttpClient()`: `HttpClient` is designed to be long-lived. Creating one per request exhausts sockets (`TIME_WAIT`). The factory pools handlers and rotates them.
- Swagger, then CORS, then `MapControllers()`.

If they ask “where is `IHttpClientFactory`?”: you don’t call it yourself. `AddHttpClient<TInterface, TClient>` uses it under the hood.

### `Properties/launchSettings.json`

Dev URLs. `http` profile is `http://localhost:5214` — same URL the frontend uses.

### `appsettings.json`

Logging + `AllowedHosts`. No secrets. Base URL and timeout are in code for this exercise; in production you would put them here.

### `Models/User.cs`, `Models/Post.cs`, `Models/Todo.cs`

Internal deserialization models. They match JSONPlaceholder (including `UserId`, `Username`). The controller never returns these. If JSONPlaceholder adds a field, it stays in this layer until you choose to map it.

### `DTOs/UserDetailsDto.cs`

Public aggregate: `id`, `name`, `email`, `posts`, `todos`. This is what Swagger and the frontend see.

### `DTOs/PostDto.cs`

Public post: `id`, `title`, `body`. No `userId` — the payload is already scoped to one user.

### `DTOs/TodoDto.cs`

Public todo: `id`, `title`, `completed`. Same reason, no `userId`.

### `DTOs/ErrorResponseDto.cs`

`{ "message": "..." }` for 404/502/503/504 so the frontend always reads one field.

### `Services/IJsonPlaceholderService.cs`

One method: `GetUserDetailsAsync(int id) → UserDetailsDto?`.
`null` = user missing. The controller does not know about models or URLs. Tests mock this interface.

### `Services/JsonPlaceholderService.cs` — the important file

Typed client. Constructor takes `HttpClient` (factory-injected).

**`GetUserDetailsAsync`**

1. `GetUserAsync` — if null, return null (404 path).
2. Start posts and todos **without awaiting**.
3. `await Task.WhenAll` — both in flight.
4. Map models → DTOs.

**Why parallel:** posts and todos do not depend on each other. Sequential would add their latencies. Parallel wait is the slower of the two.

**Why user first, not all three in parallel:** user existence is the 404. JSONPlaceholder returns `[]` for posts/todos of a fake id. Fetching the user first avoids extra calls and avoids “200 with empty lists” for a user that does not exist. Trade-off: one extra round trip vs fetching all three at once.

**`GetUserAsync`:** 404 → null. Other errors → `EnsureSuccessStatusCode()` → `HttpRequestException`. Empty/unreadable body → `JsonException`.

**`GetPostsAsync` / `GetTodosAsync`:** relative URLs on the configured base address. Null JSON → empty list, not a crash.

**`MapPosts` / `MapTodos`:** the anti-leak step. Only the fields we want leave the service.

### `Controllers/UsersController.cs`

Thin HTTP adapter.

- Injects `IJsonPlaceholderService`, not `HttpClient`.
- `GET api/users/{id}`
- `null` → 404 `"User was not found."`
- success → 200 `UserDetailsDto`
- `JsonException` → **502** unexpected format (bad gateway = upstream returned garbage)
- `HttpRequestException` → **503** unavailable (DNS, connection, 5xx)
- `TaskCanceledException` → **504** timeout (the 10s client timeout)

The process does not throw out of the action for those cases. That is the key challenge.

---

## Frontend files

The Next.js app lives in the sibling folder `user-aggregation-frontend`.

### `package.json`

Next.js 16 + React 19 + TypeScript + Tailwind. `next dev` on port 3000.

### `next.config.ts`

Default Next config. No rewrite; the page calls the API origin directly (CORS on the API).

### `app/layout.tsx`

Root HTML shell, fonts, metadata. Wraps every page. No data fetching.

### `app/globals.css`

Tailwind v4 entry (`@import "tailwindcss"`). `page.tsx` mostly uses utility classes.

### `app/types/user.ts`

TypeScript contract matching the **public DTOs**, not JSONPlaceholder:

- `UserDetails`, `Post`, `Todo`
- `ApiError { message }` for error bodies

ASP.NET Core serializes PascalCase C# properties as camelCase, so this lines up.

### `app/page.tsx` — the UI

`"use client"` because it uses `useState` / `useEffect`.

Hardcoded `GET /api/users/2` for the demo (JSONPlaceholder user 2, Ervin Howell).

**States (what the brief asks for):**

1. `loading` — pulse skeleton blocks
2. `error` — red heading + the **backend message** (or “unable to reach the aggregation API” on network failure)
3. Success with **empty** posts/todos — “No posts found.” / “No todos found.”
4. Success with data — name, email, counts, post cards, todo list with Completed/Pending

`readErrorMessage` reads `{ message }` from 404/502/503/504 so the fallback is visible in the UI, not swallowed.

`TypeError` = fetch could not connect (API not running), distinct from JSONPlaceholder being down (that is 503 from our API).

---

## How to map the brief to code if they grill you

| Requirement | Where |
|---|---|
| Accept user ID | `GET api/users/{id}` |
| Fetch profile + posts + todos | `JsonPlaceholderService.GetUserDetailsAsync` |
| `IHttpClientFactory` + timeout | `AddHttpClient<...>(Timeout = 10s)` |
| DTOs vs external models | `Models/*` vs `DTOs/*` + `MapPosts`/`MapTodos` |
| Parallel independent fetches | `Task.WhenAll(postsTask, todosTask)` |
| 404 | service `null` → `NotFound` |
| Timeout | `TaskCanceledException` → 504 |
| Failed request | `HttpRequestException` → 503 |
| Unexpected format | `JsonException` → 502 |
| No HTTP in controller | controller only calls the service |
| Don’t expose JSONPlaceholder models | nested DTOs, no `UserId` on public posts/todos |
| Skeletons / error / empty | branches in `page.tsx` |
| TypeScript interfaces | `app/types/user.ts` |

---

## Key challenge — fallback (say this clearly)

The brief allows cached response, partial data, or a clear error. I used **clear error**.

**Why not partial data:** if posts fail and todos succeed, the UI would show a real user with zero posts. That looks like “this user has no posts,” which is a lie. Fail closed.

**Why not cache in this 50-minute slice:** extra moving parts (TTL, invalidation, “is this stale?”). JSONPlaceholder is a demo API; the scoring item is “don’t crash, tell the frontend.” 502/503/504 + `{ message }` does that.

**What I would add next:** `IMemoryCache` on successful aggregates, and on 503 serve last-good data with a `warning: "stale"` field so the UI can badge it. That is stale-on-error, not silent cache.

---

## Discussion answers (memorize these)

### 1. Rate limiting

If JSONPlaceholder returned 429:

- **Reduce outbound calls:** cache by user id; **coalesce** concurrent requests for the same id (one in-flight `Task` shared by waiters).
- **Respect the API:** read `Retry-After`; exponential backoff with jitter; **do not retry 404**.
- **Protect ourselves:** Polly / Microsoft.Extensions.Http.Resilience — retry + circuit breaker. When the circuit is open, fail fast with 503 instead of stacking timeouts.
- **Optional:** a queue or rate limiter on our side so we never exceed N requests/second.

### 2. Would you cache? What strategy?

Yes, in production.

- **Where:** `IMemoryCache` on this instance for a single API. Redis if multiple instances.
- **Key:** `user:{id}` for the aggregated DTO (not three separate caches, unless you need to refresh posts independently).
- **What:** only **successful** 200 responses.
- **TTL:** 30–120 seconds. JSONPlaceholder data is static; a real user API would be short TTL + invalidation on write.
- **On outage:** return cached value + `stale: true`, else 503.
- **Do not cache** 404 forever (user might be created); a short negative cache (10–30s) is OK to shield against hammering missing IDs.

### 3. Test without the live API

Never call jsonplaceholder from CI.

**Service tests:** replace the HTTP pipeline with a fake `HttpMessageHandler` (or WireMock). Script:

- 200 user + 200 posts + 200 todos → mapped DTO
- 404 user → `null`
- 500 → `HttpRequestException`
- hang past 10s → `TaskCanceledException`
- body `{ "not": "json"` → `JsonException`
- empty user body → `JsonException`

**Controller tests:** mock `IJsonPlaceholderService`. Assert 200/404/502/503/504 and the `message` field. No network.

**Slice tests:** `WebApplicationFactory<Program>` + the fake handler registered in DI. Hit `/api/users/1` for the real JSON contract.

---

## Extra questions they often add

**Why not fetch all three in parallel?**
You can, and it is one RTT faster. I optimized for a correct 404 and fewer wasted calls. If they prefer max parallelism, say: “I’d `WhenAll` all three, then 404 if user is null, discard posts/todos.”

**Cancellation tokens?**
I would thread `CancellationToken` from the controller to `GetAsync` so a closed browser cancels outbound calls.

**Logging?**
`ILogger` on 502/503/504 with user id and exception, not the full payload.

**Comments?**
`GET /posts/{id}/comments`. I would not do that in the profile endpoint; add `GET /api/posts/{id}` if the UI needs a thread.

**Auth?**
JSONPlaceholder is public. A real API would use a named client with `DelegatingHandler` for a token, plus `HttpClient` headers.

**Idempotency?**
This is GET-only. Safe to retry 503/timeout, not 404.

---

If they only give you two minutes, say: **typed HttpClient, DTOs, user-then-parallel posts/todos, fail closed with a message the UI actually displays.** That hits every scoring line in the brief.
