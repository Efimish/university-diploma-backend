import { z } from "zod";
import { schema } from "@/db";

export type DbAuditSelect = typeof schema.audit.$inferSelect;

export const ApiAuditSelectSchema = z.object({
  id: z.guid().meta({
    description: "ID записи удита",
  }),
  userId: z.guid().optional().meta({
    description: "ID пользвателя, совершившего операцию",
  }),
  severity: z.enum(["info", "low", "medium", "high", "critical"]).meta({
    description: "Cерьёзность записи удита",
  }),
  action: z.enum(["create", "update", "delete"]).meta({
    description: "Тип записи (создание, обновление, удаление)",
  }),
  tableName: z.string().meta({
    description: "Название таблицы, в которой была совершена операция",
  }),
  recordId: z.guid().meta({
    description: "ID записи, с которой была совершена операция",
  }),
  jsonBefore: z.record(z.string(), z.unknown()).optional().meta({
    description: "Как выглядела запись до операции",
  }),
  jsonAfter: z.record(z.string(), z.unknown()).optional().meta({
    description: "Как выглядит запись после операции",
  }),
  createdAt: z.iso.datetime().meta({
    description: "Дата и время записи удита",
  }),
});

export type ApiAuditSelect = z.infer<typeof ApiAuditSelectSchema>;

export const dbToApi = (data: DbAuditSelect): ApiAuditSelect => ({
  id: data.id,
  userId: data.userId ?? undefined,
  severity: data.severity,
  action: data.action,
  tableName: data.tableName,
  recordId: data.recordId,
  jsonBefore: data.jsonBefore ?? undefined,
  jsonAfter: data.jsonAfter ?? undefined,
  createdAt: data.createdAt.toISOString(),
});
