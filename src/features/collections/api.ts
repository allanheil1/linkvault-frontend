import { RequestOptions } from "@/lib/apiClient";
import { Collection } from "@/lib/openapi/types";

type Fetcher = <T>(path: string, options?: RequestOptions) => Promise<T>;

export function listCollections(fetcher: Fetcher) {
  return fetcher<Collection[]>("/collections");
}

export function createCollection(fetcher: Fetcher, input: { name: string }) {
  return fetcher<Collection>(`/collections`, { method: "POST", body: input });
}

export function updateCollection(fetcher: Fetcher, id: string, input: { name: string }) {
  return fetcher<Collection>(`/collections/${id}`, { method: "PUT", body: input });
}

export function deleteCollection(fetcher: Fetcher, id: string) {
  return fetcher<void>(`/collections/${id}`, { method: "DELETE" });
}
