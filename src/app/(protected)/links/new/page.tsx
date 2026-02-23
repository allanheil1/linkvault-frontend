"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { createLink } from "@/features/links/api";
import { LinkForm } from "@/features/links/LinkForm";
import { listCollections } from "@/features/collections/api";
import { listTags } from "@/features/tags/api";
import { extractGeneralError } from "@/lib/problemDetails";
import { Alert, Paper, Stack, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function NewLinkPage() {
  const { fetcher } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const tagsQuery = useQuery({ queryKey: ["tags"], queryFn: () => listTags(fetcher) });
  const collectionsQuery = useQuery({ queryKey: ["collections"], queryFn: () => listCollections(fetcher) });

  const mutation = useMutation({
    mutationFn: (data: Parameters<typeof createLink>[1]) => createLink(fetcher, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["links"] });
      router.push("/links");
    },
  });

  const handleSubmit = async (values: Parameters<typeof createLink>[1]) => {
    await mutation.mutateAsync(values);
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={800} color="primary">
        Novo link
      </Typography>
      <Paper sx={{ p: 3 }}>
        <LinkForm
          collections={collectionsQuery.data ?? []}
          tags={tagsQuery.data ?? []}
          submitLabel="Criar link"
          onSubmit={handleSubmit}
          onCancel={() => router.push("/links")}
        />
        {mutation.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {extractGeneralError(mutation.error) || "Erro ao salvar."}
          </Alert>
        )}
      </Paper>
    </Stack>
  );
}
