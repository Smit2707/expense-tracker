import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1).max(60),
  color: z.string().max(16).optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
