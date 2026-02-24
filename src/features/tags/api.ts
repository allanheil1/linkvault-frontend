import { RequestOptions } from "@/lib/apiClient";
import { Tag } from "@/lib/openapi/types";

type Fetcher = <T>(path: string, options?: RequestOptions) => Promise<T>;

export function listTags(fetcher: Fetcher) {
  return fetcher<Tag[]>("/tags");
}

export function createTag(fetcher: Fetcher, input: { name: string }) {
  return fetcher<Tag>(`/tags`, { method: "POST", body: input });
}

export function updateTag(fetcher: Fetcher, id: string, input: { name: string }) {
  return fetcher<Tag>(`/tags/${id}`, { method: "PUT", body: input });
}

export function deleteTag(fetcher: Fetcher, id: string) {
  return fetcher<void>(`/tags/${id}`, { method: "DELETE" });
}

export function listPopularTags(fetcher: Fetcher) {
  return fetcher<Tag[]>(`/stats/popular-tags`);
}

