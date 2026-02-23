import { API_BASE_URL } from "./config";

export type ProblemDetails = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  traceId?: string;
};

export class ApiError extends Error {
  response: Response;
  problem?: ProblemDetails;

  constructor(message: string, response: Response, problem?: ProblemDetails) {
    super(message);
    this.name = "ApiError";
    this.response = response;
    this.problem = problem;
  }
}

export type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
};

type AuthDeps = {
  getAccessToken: () => string | null;
  refreshToken: () => Promise<string | null>;
  onUnauthorized: () => void;
};

async function readJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function buildError(response: Response, problem?: ProblemDetails | null) {
  const message = problem?.title || problem?.detail || `Request failed with ${response.status}`;
  return new ApiError(message, response, problem || undefined);
}

export function createApiClient(deps: AuthDeps) {
  const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
    const perform = async (token: string | null) => {
      const headers: Record<string, string> = {
        Accept: "application/json",
      };

      const hasBody = options.body !== undefined && options.body !== null;
      const body = hasBody && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body;

      if (hasBody && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: options.method ?? "GET",
        body: body as BodyInit | undefined,
        credentials: "include",
        signal: options.signal,
        headers: {
          ...headers,
          ...(options.headers ?? {}),
        },
      });

      const data = await readJson<unknown>(response);
      return { response, data };
    };

    const initialToken = deps.getAccessToken();
    let { response, data } = await perform(initialToken);

    if (response.status === 401) {
      const refreshed = await deps.refreshToken();
      if (refreshed) {
        ({ response, data } = await perform(refreshed));
      }
      if (response.status === 401) {
        deps.onUnauthorized();
      }
    }

    if (!response.ok) {
      throw buildError(response, data as ProblemDetails | null);
    }

    return (data as T | null) ?? ({} as T);
  };

  return { request };
}
