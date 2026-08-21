"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { ApiError, UserDetails } from "./types/user";

const API_URL = "http://localhost:5214/api/users/2";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to load user.";
}

export default function Home() {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const { data } = await axios.get<UserDetails>(API_URL);
        setUser(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  if (loading) {
    return (
      <main>
        <p>Loading…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <h1>Something went wrong</h1>
        <p>{error}</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <p>No user found.</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{user.name}</h1>
      <p>{user.email}</p>

      <p>
        Posts: {user.posts.length} | Todos: {user.todos.length}
      </p>

      <h2>Posts</h2>
      {user.posts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        <ul>
          {user.posts.map((post) => (
            <li key={post.id}>
              <strong>{post.title}</strong>
              <p>{post.body}</p>
            </li>
          ))}
        </ul>
      )}

      <h2>Todos</h2>
      {user.todos.length === 0 ? (
        <p>No todos found.</p>
      ) : (
        <ul>
          {user.todos.map((todo) => (
            <li key={todo.id}>
              {todo.title} — {todo.completed ? "Completed" : "Pending"}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
