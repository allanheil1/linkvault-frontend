import { ApiError } from "@/lib/apiClient";

type FieldAliases = Record<string, string>;

const defaultFieldAliases: FieldAliases = {
  email: "email",
  password: "password",
  name: "name",
  url: "url",
  title: "title",
  note: "note",
  collectionid: "collectionId",
  tagids: "tags",
  tags: "tags",
};

function normalizeFieldName(fieldName: string): string {
  if (!fieldName) return fieldName;
  return fieldName.charAt(0).toLowerCase() + fieldName.slice(1);
}

function buildAliases(customAliases?: FieldAliases): FieldAliases {
  const aliases = { ...defaultFieldAliases };

  if (!customAliases) {
    return aliases;
  }

  Object.entries(customAliases).forEach(([source, target]) => {
    aliases[source.toLowerCase()] = target;
  });

  return aliases;
}

export function extractFieldErrors(error: unknown, customAliases?: FieldAliases): Record<string, string> {
  if (!(error instanceof ApiError)) return {};

  const errors = error.problem?.errors;
  if (!errors) return {};

  const aliases = buildAliases(customAliases);

  return Object.fromEntries(
    Object.entries(errors).map(([key, value]) => {
      const normalizedKey = normalizeFieldName(key);
      const mappedKey = aliases[normalizedKey.toLowerCase()] ?? normalizedKey;
      return [mappedKey, value.join("; ")];
    }),
  );
}

export function extractGeneralError(error: unknown): string | null {
  if (error instanceof ApiError) {
    const problem = error.problem;
    if (!problem) {
      return error.message;
    }

    if (problem.detail) {
      return problem.detail;
    }

    if (problem.errors) {
      const firstFieldError = Object.values(problem.errors).flat()[0];
      if (firstFieldError) {
        return firstFieldError;
      }
    }

    return problem.title || error.message;
  }

  if (error instanceof Error) return error.message;
  return null;
}
