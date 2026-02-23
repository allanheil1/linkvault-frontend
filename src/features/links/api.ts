import { RequestOptions } from "@/lib/apiClient";
import { Link, PagedList, CreateLinkRequest, UpdateLinkRequest } from "@/lib/openapi/types";

export type LinksFilters = {
  query?: string;
  tag?: string;
  collection?: string;
  favorite?: boolean;
  page?: number;
  pageSize?: number;
  sort?: string;
};

type Fetcher = <T>(path: string, options?: RequestOptions) => Promise<T>;

function toQuery(params: Record<string, unknown>) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    qs.set(key, String(value));
  });
  const query = qs.toString();
  return query ? `?${query}` : "";
}

export function listLinks(fetcher: Fetcher, filters: LinksFilters) {
  return fetcher<PagedList<Link>>(`/links${toQuery(filters)}`);
}

export function getLink(fetcher: Fetcher, id: string) {
  return fetcher<Link>(`/links/${id}`);
}

export function createLink(fetcher: Fetcher, input: CreateLinkRequest) {
  return fetcher<Link>(`/links`, { method: "POST", body: input });
}

export function updateLink(fetcher: Fetcher, id: string, input: UpdateLinkRequest) {
  return fetcher<Link>(`/links/${id}`, { method: "PUT", body: input });
}

export function deleteLink(fetcher: Fetcher, id: string) {
  return fetcher<void>(`/links/${id}`, { method: "DELETE" });
}

export function toggleFavorite(fetcher: Fetcher, id: string) {
  return fetcher<Link>(`/links/${id}/favorite`, { method: "PATCH" });
}

export function listCollectionLinks(fetcher: Fetcher, collectionId: string, filters: Partial<LinksFilters> = {}) {
  return fetcher<PagedList<Link>>(`/collections/${collectionId}/links${toQuery(filters)}`);
}
