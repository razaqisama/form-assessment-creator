import { z } from 'zod';

export const textMetadataSchema = z.object({
  placeholder: z.string().optional(),
  maxLength: z.number().int().positive().optional(),
});
export type TextMetadata = z.infer<typeof textMetadataSchema>;

export const selectOptionSchema = z.object({ value: z.string(), label: z.string() });
export const selectMetadataSchema = z.object({
  options: z.array(selectOptionSchema).min(1),
});
export type SelectOption = z.infer<typeof selectOptionSchema>;
export type SelectMetadata = z.infer<typeof selectMetadataSchema>;

export const likertMetadataSchema = z.object({
  scale: z.array(z.number().int()).min(2),
  labels: z.record(z.string(), z.string()).optional(),
});
export type LikertMetadata = z.infer<typeof likertMetadataSchema>;

export const questionTypeSchema = z.enum(['text', 'select', 'likert']);
export type QuestionType = z.infer<typeof questionTypeSchema>;

export const questionMetadataSchema = z.union([
  z.object({ type: z.literal('text'), config: textMetadataSchema.optional() }),
  z.object({ type: z.literal('select'), config: selectMetadataSchema }),
  z.object({ type: z.literal('likert'), config: likertMetadataSchema }),
]);
export type QuestionMetadata = z.infer<typeof questionMetadataSchema>;

export const answerValueSchema = z.union([
  z.object({ type: z.literal('text'), value: z.string().nullable() }),
  z.object({ type: z.literal('select'), value: z.string().nullable() }),
  z.object({ type: z.literal('likert'), value: z.number().int().nullable() }),
]);
export type AnswerValue = z.infer<typeof answerValueSchema>;
