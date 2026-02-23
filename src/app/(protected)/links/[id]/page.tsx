"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { getLink, updateLink, toggleFavorite } from "@/features/links/api";
import { LinkForm } from "@/features/links/LinkForm";
import { listCollections } from "@/features/collections/api";
import { listTags } from "@/features/tags/api";
import { extractGeneralError } from "@/lib/problemDetails";
import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function EditLinkPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { fetcher } = useAuth();
  const queryClient = useQueryClient();

  const linkQuery = useQuery({ queryKey: ["link", id], queryFn: () => getLink(fetcher, id), enabled: !!id });
  const tagsQuery = useQuery({ queryKey: ["tags"], queryFn: () => listTags(fetcher) });
  const collectionsQuery = useQuery({ queryKey: ["collections"], queryFn: () => listCollections(fetcher) });

  const updateMutation = useMutation({
    mutationFn: (data: Parameters<typeof updateLink>[2]) => updateLink(fetcher, id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["links"] });
      router.push("/links");
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: () => toggleFavorite(fetcher, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["links"] }),
  });

  if (!id) return null;

  if (linkQuery.isLoading) {
    return <Typography>Carregando...</Typography>;
  }

  if (linkQuery.isError || !linkQuery.data) {
    return <Alert severity="error">Erro ao carregar link.</Alert>;
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary">
            Editar link
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Atualize dados do link e seus metadados.
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => favoriteMutation.mutate()} disabled={favoriteMutation.isPending}>
          {linkQuery.data.isFavorite ? "Remover favorito" : "Marcar favorito"}
        </Button>
      </Stack>

      <Paper sx={{ p: 3 }}>
        <LinkForm
          initial={{
            url: linkQuery.data.url,
            title: linkQuery.data.title,
            note: linkQuery.data.note ?? "",
            collectionId: linkQuery.data.collectionId ?? null,
            tags: linkQuery.data.tags?.map((t) => t.id) ?? [],
          }}
          collections={collectionsQuery.data ?? []}
          tags={tagsQuery.data ?? []}
          submitLabel="Salvar alterações"
          onSubmit={(values) => updateMutation.mutateAsync(values)}
          onCancel={() => router.push("/links")}
        />

        {(updateMutation.isError || favoriteMutation.isError) && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {extractGeneralError(updateMutation.error || favoriteMutation.error) || "Erro ao salvar."}
          </Alert>
        )}
      </Paper>
    </Stack>
  );
}
