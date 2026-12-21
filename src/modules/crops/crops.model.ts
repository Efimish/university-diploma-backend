import { z } from "zod";
import { schema } from "@/db";

export type DbCropInsert = typeof schema.crops.$inferInsert;
export type DbCropSelect = typeof schema.crops.$inferSelect;

export const ApiCropInsertSchema = z
  .object({
    title: z.string().describe("Название культуры"),
    isEmployeePickingOpen: z
      .boolean()
      .optional()
      .describe("Открыт ли сейчас сбор для сборщиков"),
    isSelfPickingOpen: z
      .boolean()
      .optional()
      .describe("Открыт ли сейчас самосбор"),
    employeePricePerKg: z.int().min(0).describe("Цена для сборщиков"),
    selfPickingPricePerKg: z.int().min(0).describe("Цена для самосборщиков"),
  })
  .describe("Культура");

export const ApiCropSelectSchema = ApiCropInsertSchema.extend({
  id: z.guid().describe("ID культуры"),
  isEmployeePickingOpen: z
    .boolean()
    .describe("Открыт ли сейчас сбор для сборщиков"),
  isSelfPickingOpen: z.boolean().describe("Открыт ли сейчас самосбор"),
}).describe("Культура");

export type ApiCropInsert = z.infer<typeof ApiCropInsertSchema>;
export type ApiCropSelect = z.infer<typeof ApiCropSelectSchema>;

export const apiToDb = (data: ApiCropInsert): DbCropInsert => data;
export const dbToApi = (data: DbCropSelect): ApiCropSelect => data;
