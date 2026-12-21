import { z } from "zod";
import { schema } from "@/db";

export type DbCropInsert = typeof schema.crops.$inferInsert;
export type DbCropSelect = typeof schema.crops.$inferSelect;

export const ApiCropInsertSchema = z
  .object({
    title: z.string().describe("Название культуры"),
    isPickingOpen: z.boolean().optional().describe("Открыт ли сейчас сбор"),
    internalPricePerKg: z.int().min(0).describe("Цена для сборщиков"),
    externalPricePerKg: z.int().min(0).describe("Цена для самосборщиков"),
  })
  .describe("Культура");

export const ApiCropSelectSchema = ApiCropInsertSchema.extend({
  id: z.guid().describe("ID культуры"),
  isPickingOpen: z.boolean().describe("Открыт ли сейчас сбор"),
}).describe("Культура");

export type ApiCropInsert = z.infer<typeof ApiCropInsertSchema>;
export type ApiCropSelect = z.infer<typeof ApiCropSelectSchema>;

export const apiToDb = (data: ApiCropInsert): DbCropInsert => data;
export const dbToApi = (data: DbCropSelect): ApiCropSelect => data;
