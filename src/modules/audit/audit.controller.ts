import { Elysia } from "elysia";
import { z } from "zod";
import { HttpError, HttpErrorSchema } from "@/error";
import { ApiAuditSelectSchema, dbToApi } from "./audit.model";
import { db } from "@/db";

const auditLogNotFoundError = new HttpError(404, "Запись аудита не найдена");

export const auditController = new Elysia({ prefix: "audit" })
  .get(
    "",
    async () => {
      const auditLogs = await db.query.audit.findMany({
        orderBy: { createdAt: "asc" },
      });
      return auditLogs.map(dbToApi);
    },
    {
      detail: {
        summary: "Получить все записи аудита",
      },
      response: {
        200: ApiAuditSelectSchema.array().describe("Журнал аудита"),
      },
    },
  )
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const auditLog = await db.query.audit.findFirst({
        where: { id },
      });
      if (!auditLog) throw auditLogNotFoundError;
      return dbToApi(auditLog);
    },
    {
      detail: {
        summary: "Получить запись аудита по ID",
      },
      params: z.object({ id: z.guid() }),
      response: {
        200: ApiAuditSelectSchema,
        404: HttpErrorSchema,
      },
    },
  );
