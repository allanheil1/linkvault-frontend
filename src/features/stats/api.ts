import { RequestOptions } from "@/lib/apiClient";
import { StatsOverview, Tag } from "@/lib/openapi/types";

type Fetcher = <T>(path: string, options?: RequestOptions) => Promise<T>;

export function fetchOverview(fetcher: Fetcher) {
  return fetcher<StatsOverview>(`/stats/overview`);
}

export function fetchPopularTags(fetcher: Fetcher) {
  return fetcher<Tag[]>(`/stats/popular-tags`);
}

