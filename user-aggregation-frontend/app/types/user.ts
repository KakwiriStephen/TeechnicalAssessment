export interface Post {
  id: number;
  title: string;
  body: string;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export interface UserDetails {
  id: number;
  name: string;
  email: string;
  posts: Post[];
  todos: Todo[];
}

export interface ApiError {
  message: string;
}
