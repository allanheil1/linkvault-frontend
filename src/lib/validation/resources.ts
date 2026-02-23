import { z } from "zod";

export const linkSchema = z.object({
  url: z.string().url("URL inválida"),
  title: z.string().min(1, "Título obrigatório"),
  note: z.string().max(500).optional().nullable(),
  collectionId: z.string().uuid().optional().nullable(),
  tags: z.array(z.string().uuid()).optional(),
});

export type LinkInput = z.infer<typeof linkSchema>;

export const tagSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
});
export type TagInput = z.infer<typeof tagSchema>;

export const collectionSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
});
export type CollectionInput = z.infer<typeof collectionSchema>;
