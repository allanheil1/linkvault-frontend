"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { createCollection, deleteCollection, listCollections, updateCollection } from "@/features/collections/api";
import { collectionSchema, CollectionInput } from "@/lib/validation/resources";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Link as MuiLink,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import NextLink from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { extractFieldErrors, extractGeneralError } from "@/lib/problemDetails";

export default function CollectionsPage() {
  const { fetcher } = useAuth();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);

  const collectionsQuery = useQuery({ queryKey: ["collections"], queryFn: () => listCollections(fetcher) });

  const createMutation = useMutation({
    mutationFn: (input: CollectionInput) => createCollection(fetcher, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      reset({ name: "" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateCollection(fetcher, id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCollection(fetcher, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collections"] }),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CollectionInput>({ resolver: zodResolver(collectionSchema), defaultValues: { name: "" } });

  const onSubmit = async (values: CollectionInput) => {
    clearErrors();

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, name: values.name });
      } else {
        await createMutation.mutateAsync(values);
      }
    } catch (submissionError) {
      const fieldErrors = extractFieldErrors(submissionError);
      if (fieldErrors.name) {
        setError("name", { message: fieldErrors.name });
      }
      throw submissionError;
    }

    reset({ name: "" });
    setEditingId(null);
  };

  const startEdit = (id: string, name: string) => {
    setEditingId(id);
    setValue("name", name);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir coleção?")) return;
    await deleteMutation.mutateAsync(id);
  };

  const error = extractGeneralError(createMutation.error || updateMutation.error || deleteMutation.error);

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={800} color="primary">
        Coleções
      </Typography>

      <Paper sx={{ p: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
            <TextField
              label="Nome da coleção"
              {...register("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
              fullWidth
            />
            <Button type="submit" variant="contained" startIcon={editingId ? <SaveIcon /> : <AddIcon />} disabled={isSubmitting}>
              {editingId ? "Salvar" : "Adicionar"}
            </Button>
            {editingId && (
              <Button variant="text" onClick={() => { reset({ name: "" }); setEditingId(null); }}>
                Cancelar
              </Button>
            )}
          </Stack>
        </form>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nome</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {collectionsQuery.data?.map((collection) => (
              <TableRow key={collection.id} hover>
                <TableCell>
                  <MuiLink component={NextLink} href={`/collections/${collection.id}`} underline="hover">
                    {collection.name}
                  </MuiLink>
                </TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(collection.id, collection.name)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="warning" onClick={() => handleDelete(collection.id)}>
                    <DeleteIcon />
                  </IconButton>
                  <IconButton component={NextLink} href={`/collections/${collection.id}`}>
                    <ArrowForwardIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {(collectionsQuery.data?.length ?? 0) === 0 && (
              <TableRow>
                <TableCell colSpan={2}>
                  <Box textAlign="center" py={3}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma coleção cadastrada.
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
