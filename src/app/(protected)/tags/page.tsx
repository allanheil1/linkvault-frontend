"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import { createTag, deleteTag, listTags, updateTag } from "@/features/tags/api";
import { tagSchema, TagInput } from "@/lib/validation/resources";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  IconButton,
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
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { extractFieldErrors, extractGeneralError } from "@/lib/problemDetails";

export default function TagsPage() {
  const { fetcher } = useAuth();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);

  const tagsQuery = useQuery({ queryKey: ["tags"], queryFn: () => listTags(fetcher) });

  const createMutation = useMutation({
    mutationFn: (input: TagInput) => createTag(fetcher, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      reset({ name: "" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateTag(fetcher, id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTag(fetcher, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tags"] }),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<TagInput>({ resolver: zodResolver(tagSchema), defaultValues: { name: "" } });

  const onSubmit = async (values: TagInput) => {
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
    if (!confirm("Excluir tag?")) return;
    await deleteMutation.mutateAsync(id);
  };

  const error = extractGeneralError(createMutation.error || updateMutation.error || deleteMutation.error);

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={800} color="primary">
        Tags
      </Typography>

      <Paper sx={{ p: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
            <TextField
              label="Nome da tag"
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
            {tagsQuery.data?.map((tag) => (
              <TableRow key={tag.id} hover>
                <TableCell>{tag.name}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => startEdit(tag.id, tag.name)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="warning" onClick={() => handleDelete(tag.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {(tagsQuery.data?.length ?? 0) === 0 && (
              <TableRow>
                <TableCell colSpan={2}>
                  <Box textAlign="center" py={3}>
                    <Typography variant="body2" color="text.secondary">
                      Nenhuma tag cadastrada.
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
