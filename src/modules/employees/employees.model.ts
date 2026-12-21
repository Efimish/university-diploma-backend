import { z } from "zod";
import { schema } from "@/db";

export type DbEmployeeInsert = typeof schema.employees.$inferInsert;
export type DbEmployeeSelect = typeof schema.employees.$inferSelect;

export const ApiEmployeeInsertSchema = z.object({
  role: z
    .enum([
      "председатель кооператива",
      "агроном",
      "бригадир самосбора",
      "бригадир работников",
      "сборщик",
    ])
    .meta({
      description: "Должность сотрудника",
    }),
  name: z.string().meta({
    description: "Имя сотрудника",
  }),
  active: z.boolean().meta({
    description: "Нанят ли сотрудника (false = уволен)",
  }),
});

export const ApiEmployeeSelectSchema = ApiEmployeeInsertSchema.extend({
  id: z.guid().meta({
    description: "ID сотрудника",
  }),
  createdAt: z.iso.datetime().meta({
    description: "Дата и время создания сотрудника",
  }),
});

export type ApiEmployeeInsert = z.infer<typeof ApiEmployeeInsertSchema>;
export type ApiEmployeeSelect = z.infer<typeof ApiEmployeeSelectSchema>;

export const apiToDb = (data: ApiEmployeeInsert): DbEmployeeInsert => data;
export const dbToApi = (data: DbEmployeeSelect): ApiEmployeeSelect => ({
  id: data.id,
  role: data.role,
  name: data.name,
  active: data.active,
  createdAt: data.createdAt.toISOString(),
});
