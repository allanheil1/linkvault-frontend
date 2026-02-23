"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { listCollectionLinks } from "@/features/links/api";
import { listCollections } from "@/features/collections/api";
import { extractGeneralError } from "@/lib/problemDetails";
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

export default function CollectionDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { fetcher } = useAuth();

  const collectionQuery = useQuery({ queryKey: ["collections", id], queryFn: () => listCollections(fetcher).then((list) => list.find((c) => c.id === id)), enabled: !!id });
  const linksQuery = useQuery({ queryKey: ["collection-links", id], queryFn: () => listCollectionLinks(fetcher, id), enabled: !!id });

  if (!id) return null;

  if (linksQuery.isLoading) {
    return <Typography>Carregando...</Typography>;
  }

  if (linksQuery.isError) {
    return <Alert severity="error">{extractGeneralError(linksQuery.error) || "Erro ao carregar coleção."}</Alert>;
  }

  const links = linksQuery.data?.items ?? [];

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" spacing={1} alignItems="center">
          <Button startIcon={<ArrowBackIcon />} onClick={() => router.push("/collections")}>Voltar</Button>
          <Typography variant="h5" fontWeight={800} color="primary">
            {collectionQuery.data?.name ?? "Coleção"}
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {links.length} link(s)
        </Typography>
      </Stack>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Título</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Tags</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id} hover>
                <TableCell>{link.title}</TableCell>
                <TableCell>
                  <a href={link.url} target="_blank" rel="noreferrer">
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
              </TableRow>
            ))}
            {links.length === 0 && (
              <TableRow>
                <TableCell colSpan={3}>
                  <Box textAlign="center" py={3}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhum link nesta coleção.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
