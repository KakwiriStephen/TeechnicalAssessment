# Customer Dashboard

Next.js + TypeScript dashboard for a paginated customer list, search, detail view, related orders, and CRUD. The UI talks to an ASP.NET Core API backed by PostgreSQL.

## Prerequisites

- Node.js 20+
- .NET 10 SDK
- PostgreSQL 14+ (`psql`)

The API expects a local database named `customer_dashboard`. Create it once:

```bash
createdb customer_dashboard
# or
psql -d postgres -c "CREATE DATABASE customer_dashboard;"
```

Default connection (Homebrew Postgres, current OS user, no password):

`Host=localhost;Port=5432;Database=customer_dashboard;Username=Stephen`

Override `ConnectionStrings:Postgres` in `backend/appsettings.Development.json` if your user or port differs.

## Run

Terminal 1 — API (`http://localhost:5261`):

```bash
cd backend
dotnet run --launch-profile http
```

On first start the API creates tables and seeds 24 customers plus related orders.

Terminal 2 — dashboard (`http://localhost:3000`):

```bash
npm install
npm run dev
```

Optional frontend env (`NEXT_PUBLIC_API_BASE_URL`, defaults to `http://localhost:5261`):

```bash
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:5261" > .env.local
```

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/customers?search=&page=1&pageSize=10` | Paginated, searchable list |
| GET | `/api/customers/{id}` | Customer details including orders |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer (cascades orders) |
| POST | `/api/customers/{id}/orders` | Create related order |
| PUT | `/api/orders/{id}` | Update order |
| DELETE | `/api/orders/{id}` | Delete order |

Search matches first name, last name, email, and company (`ILIKE`).
