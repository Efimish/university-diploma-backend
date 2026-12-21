import { z } from "zod";
import { schema } from "@/db";

export type DbAuditSelect = typeof schema.audit.$inferSelect;

export const ApiAuditSelectSchema = z
  .object({
    id: z.guid().describe("ID записи удита"),
    userId: z
      .guid()
      .optional()
      .describe("ID пользвателя, совершившего операцию"),
    severity: z
      .enum(["info", "low", "medium", "high", "critical"])
      .describe("Cерьёзность записи удита"),
    action: z
      .enum(["create", "update", "delete"])
      .describe("Тип записи (создание, обновление, удаление)"),
    tableName: z
      .string()
      .describe("Название таблицы, в которой была совершена операция"),
    recordId: z.guid().describe("ID записи, с которой была совершена операция"),
    jsonBefore: z
      .record(z.string(), z.unknown())
      .optional()
      .describe("Как выглядела запись до операции"),
    jsonAfter: z
      .record(z.string(), z.unknown())
      .optional()
      .describe("Как выглядит запись после операции"),
    createdAt: z.iso.datetime().describe("Дата и время записи удита"),
  })
  .describe("Запись аудита");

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
