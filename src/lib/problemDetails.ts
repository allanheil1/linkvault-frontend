import { ApiError } from "@/lib/apiClient";

export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const errors = error.problem?.errors;
  if (!errors) return {};
  return Object.fromEntries(
    Object.entries(errors).map(([key, value]) => [key, value.join("; ")]),
  );
}

export function extractGeneralError(error: unknown): string | null {
  if (error instanceof ApiError) {
    return error.problem?.detail || error.message;
  }
  if (error instanceof Error) return error.message;
  return null;
}
