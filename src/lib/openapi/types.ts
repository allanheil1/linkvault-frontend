// Auto-generated placeholder. Replace via npm run gen:api when backend swagger is available.

export type User = {
  id: string;
  name: string;
  email: string;
};

export type Link = {
  id: string;
  url: string;
  title: string;
  note?: string | null;
  isFavorite: boolean;
  collectionId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  tags?: Tag[];
};

export type Tag = {
  id: string;
  name: string;
};

export type Collection = {
  id: string;
  name: string;
};

export type PagedList<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type LoginResponse = {
  accessToken: string;
  user: User;
};

export type CreateLinkRequest = {
  url: string;
  title: string;
  note?: string | null;
  collectionId?: string | null;
  tags?: string[];
};

export type UpdateLinkRequest = CreateLinkRequest & { isFavorite?: boolean };

export type CreateTagRequest = { name: string };
export type CreateCollectionRequest = { name: string };

export type StatsOverview = {
  totalLinks: number;
  totalTags: number;
  totalCollections: number;
  favorites: number;
};
