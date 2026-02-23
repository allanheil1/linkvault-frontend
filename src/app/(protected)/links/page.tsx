"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { listLinks, toggleFavorite, deleteLink } from "@/features/links/api";
import { listCollections } from "@/features/collections/api";
import { listTags } from "@/features/tags/api";
import { fetchOverview, fetchPopularTags } from "@/features/stats/api";
import { extractGeneralError } from "@/lib/problemDetails";
import { Link, Tag, Collection, PagedList, StatsOverview } from "@/lib/openapi/types";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  MenuItem,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import LinkIcon from "@mui/icons-material/Link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const pageSizes = [10, 20, 50];

export default function LinksPage() {
  const { fetcher } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("query") ?? "");
  const [tag, setTag] = useState<string>(params.get("tag") ?? "");
  const [collection, setCollection] = useState<string>(params.get("collection") ?? "");
  const [favorite, setFavorite] = useState<string>(params.get("favorite") ?? "");
  const [page, setPage] = useState<number>(Number(params.get("page") || 1));
  const [pageSize, setPageSize] = useState<number>(Number(params.get("pageSize") || 10));
  const [sort, setSort] = useState(params.get("sort") ?? "-createdAt");

  const filters = useMemo(
    () => ({ query, tag, collection, favorite: favorite === "true" ? true : favorite === "false" ? false : undefined, page, pageSize, sort }),
    [query, tag, collection, favorite, page, pageSize, sort],
  );

  const linksQuery = useQuery<PagedList<Link>>({
    queryKey: ["links", filters],
    queryFn: () => listLinks(fetcher, filters),
  });

  const tagsQuery = useQuery<Tag[]>({ queryKey: ["tags"], queryFn: () => listTags(fetcher) });
  const collectionsQuery = useQuery<Collection[]>({ queryKey: ["collections"], queryFn: () => listCollections(fetcher) });
  const statsQuery = useQuery<StatsOverview>({ queryKey: ["stats"], queryFn: () => fetchOverview(fetcher) });
  const popularTagsQuery = useQuery<Tag[]>({ queryKey: ["tags", "popular"], queryFn: () => fetchPopularTags(fetcher) });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => toggleFavorite(fetcher, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["links"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLink(fetcher, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["links"] }),
  });

  const handleDelete = async (id: string) => {
    if (!confirm("Confirmar exclusão do link?")) return;
    await deleteMutation.mutateAsync(id);
  };

  const links = linksQuery.data?.items ?? [];

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary" display="flex" alignItems="center" gap={1}>
            <LinkIcon /> Links
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pesquise, filtre e gerencie seus links.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => router.push("/links/new")}>
          Novo link
        </Button>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
          <TextField label="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Título, nota ou URL" fullWidth />
          <TextField select label="Tag" value={tag} onChange={(e) => setTag(e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="">Todas</MenuItem>
            {tagsQuery.data?.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField select label="Coleção" value={collection} onChange={(e) => setCollection(e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="">Todas</MenuItem>
            {collectionsQuery.data?.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField select label="Favorito" value={favorite} onChange={(e) => setFavorite(e.target.value)} sx={{ minWidth: 140 }}>
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="true">Apenas favoritos</MenuItem>
            <MenuItem value="false">Não favoritos</MenuItem>
          </TextField>
          <TextField select label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value)} sx={{ minWidth: 160 }}>
            <MenuItem value="-createdAt">Mais recentes</MenuItem>
            <MenuItem value="createdAt">Mais antigos</MenuItem>
          </TextField>
          <Button variant="outlined" onClick={() => setPage(1)} sx={{ height: 56 }}>
            Aplicar
          </Button>
        </Stack>
      </Paper>

      {statsQuery.data && (
        <Paper sx={{ p: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} divider={<Divider flexItem orientation="vertical" />}>
            <Stat label="Links" value={statsQuery.data.totalLinks} />
            <Stat label="Favoritos" value={statsQuery.data.favorites} />
            <Stat label="Tags" value={statsQuery.data.totalTags} />
            <Stat label="Coleções" value={statsQuery.data.totalCollections} />
          </Stack>
        </Paper>
      )}

      {popularTagsQuery.data && popularTagsQuery.data.length > 0 && (
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            Tags populares:
          </Typography>
          {popularTagsQuery.data.map((t) => (
            <Chip key={t.id} label={t.name} size="small" />
          ))}
        </Stack>
      )}

      <Paper sx={{ p: 0 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Título</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Tags</TableCell>
              <TableCell>Coleção</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id} hover>
                <TableCell>
                  <Stack spacing={0.5}>
                    <Typography fontWeight={700}>{link.title}</Typography>
                    {link.note && (
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {link.note}
                      </Typography>
                    )}
                  </Stack>
                </TableCell>
                <TableCell>
                  <a href={link.url} target="_blank" rel="noreferrer" style={{ color: "#2563eb" }}>
                    {link.url}
                  </a>
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} flexWrap="wrap" rowGap={1}>
                    {link.tags?.map((t) => (
                      <Chip key={t.id} label={t.name} size="small" />
                    ))}
                  </Stack>
                </TableCell>
                <TableCell>{link.collectionId ? collectionsQuery.data?.find((c) => c.id === link.collectionId)?.name : "-"}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Favorito">
                    <IconButton onClick={() => toggleMutation.mutate(link.id)} color={link.isFavorite ? "error" : "default"}>
                      {link.isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Editar">
                    <IconButton onClick={() => router.push(`/links/${link.id}`)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton onClick={() => handleDelete(link.id)} color="warning">
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {links.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Box textAlign="center" py={4}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhum link encontrado.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {linksQuery.data && linksQuery.data.total > 0 && (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <TextField
            select
            size="small"
            label="Itens"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            sx={{ width: 120 }}
          >
            {pageSizes.map((size) => (
              <MenuItem key={size} value={size}>
                {size}
              </MenuItem>
            ))}
          </TextField>
          <Pagination
            page={page}
            count={Math.max(1, Math.ceil((linksQuery.data?.total ?? 0) / pageSize))}
            onChange={(_, value) => setPage(value)}
          />
        </Stack>
      )}

      {(linksQuery.isError || toggleMutation.isError || deleteMutation.isError) && (
        <Alert severity="error">{extractGeneralError(linksQuery.error || toggleMutation.error || deleteMutation.error) || "Erro ao carregar links."}</Alert>
      )}
    </Stack>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Box>
      <Typography variant="h6" fontWeight={800} color="primary">
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}
