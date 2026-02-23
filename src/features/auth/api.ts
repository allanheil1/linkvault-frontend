import { API_BASE_URL } from "@/lib/config";
import { ApiError, ProblemDetails } from "@/lib/apiClient";
import { LoginResponse, User } from "@/lib/openapi/types";

async function readJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function ensureOk(response: Response, problem: ProblemDetails | null) {
  if (!response.ok) {
    const message = problem?.title || problem?.detail || "Erro na requisição";
    throw new ApiError(message, response, problem || undefined);
  }
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await readJson<LoginResponse | ProblemDetails>(response);
  ensureOk(response, data as ProblemDetails | null);
  return data as LoginResponse;
}

export async function fetchMe(token: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await readJson<User | ProblemDetails>(response);
  ensureOk(response, data as ProblemDetails | null);
  return data as User;
}

export async function refreshAccessToken(): Promise<string | null> {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    return null;
  }
  const data = await readJson<{ accessToken: string }>(response);
  return data?.accessToken ?? null;
}

export async function logoutRequest(): Promise<void> {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}
