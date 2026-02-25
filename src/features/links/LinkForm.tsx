"use client";

import { linkSchema, LinkInput } from "@/lib/validation/resources";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Chip, MenuItem, Stack, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { Controller, useForm } from "react-hook-form";
import { useConfirmOnLeave } from "@/lib/useConfirmOnLeave";
import { useEffect } from "react";
import { extractFieldErrors } from "@/lib/problemDetails";
import { ApiError } from "@/lib/apiClient";
import { Tag, Collection } from "@/lib/openapi/types";

type Props = {
  initial?: Partial<LinkInput>;
  collections: Collection[];
  tags: Tag[];
  submitLabel: string;
  onSubmit: (values: LinkInput) => Promise<unknown>;
  onCancel?: () => void;
};

export function LinkForm({ initial, collections, tags, submitLabel, onSubmit, onCancel }: Props) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<LinkInput>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      url: initial?.url ?? "",
      title: initial?.title ?? "",
      note: initial?.note ?? "",
      collectionId: initial?.collectionId ?? null,
      tags: initial?.tags ?? [],
    },
  });

  useConfirmOnLeave(isDirty && !isSubmitting);

  useEffect(() => {
    reset({
      url: initial?.url ?? "",
      title: initial?.title ?? "",
      note: initial?.note ?? "",
      collectionId: initial?.collectionId ?? null,
      tags: initial?.tags ?? [],
    });
  }, [initial, reset]);

  const submit = async (values: LinkInput) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (error instanceof ApiError) {
        const fieldErrors = extractFieldErrors(error, {
          tagIds: "tags",
        });

        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field as keyof LinkInput, { message });
        });
      }
      throw error;
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(submit)} noValidate>
      <Stack spacing={2}>
        <TextField
          label="Título"
          fullWidth
          {...register("title")}
          error={!!errors.title}
          helperText={errors.title?.message}
        />
        <TextField
          label="URL"
          fullWidth
          {...register("url")}
          error={!!errors.url}
          helperText={errors.url?.message}
        />
        <TextField
          label="Nota"
          fullWidth
          multiline
          minRows={2}
          {...register("note")}
          error={!!errors.note}
          helperText={errors.note?.message}
        />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Controller
            control={control}
            name="collectionId"
            render={({ field }) => (
              <TextField
                select
                label="Coleção"
                fullWidth
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value || null)}
                error={!!errors.collectionId}
                helperText={errors.collectionId?.message || "Opcional"}
              >
                <MenuItem value="">Sem coleção</MenuItem>
                {collections.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <Autocomplete
                multiple
                options={tags}
                getOptionLabel={(option) => option.name}
                value={tags.filter((t) => field.value?.includes(t.id))}
                onChange={(_, value) => field.onChange(value.map((v) => v.id))}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip label={option.name} size="small" {...getTagProps({ index })} key={option.id} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tags"
                    error={!!errors.tags}
                    helperText={(errors.tags as unknown as { message?: string })?.message}
                  />
                )}
              />
            )}
          />
        </Stack>
      </Stack>

      <Stack direction="row" spacing={2} mt={3} justifyContent="flex-end">
        {onCancel && (
          <Button variant="text" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}
