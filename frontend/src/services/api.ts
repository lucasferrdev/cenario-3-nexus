export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface TaskInput {
  title: string;
  description?: string;
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  completed?: boolean;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const baseUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : undefined;

  if (!response.ok) {
    const message =
      body && typeof body.error === "string"
        ? body.error
        : "Não foi possível concluir a operação";
    throw new ApiError(response.status, message);
  }

  return body as T;
}

export function register(input: RegisterInput) {
  return request<User>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function login(input: LoginInput) {
  return request<{ token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getTasks(token: string, completed?: boolean) {
  const query =
    completed === undefined ? "" : `?completed=${completed ? "true" : "false"}`;
  return request<Task[]>(`/tasks${query}`, {}, token);
}

export function createTask(input: TaskInput, token: string) {
  return request<Task>(
    "/tasks",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    token,
  );
}

export function updateTask(id: string, input: TaskUpdate, token: string) {
  return request<Task>(
    `/tasks/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
    token,
  );
}

export function deleteTask(id: string, token: string) {
  return request<void>(
    `/tasks/${id}`,
    {
      method: "DELETE",
    },
    token,
  );
}
