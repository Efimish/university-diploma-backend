import { Elysia } from "elysia";
import { z } from "zod";
import { HttpError, HttpErrorSchema } from "@/error";
import { ApiAuditSelectSchema, dbToApi } from "./audit.model";
import { QueryPaginationSchema, paginated } from "@/modules/pagination";
import { db } from "@/db";

const auditLogNotFoundError = new HttpError(404, "Запись аудита не найдена");

export const auditController = new Elysia({ prefix: "audit" })
  .get(
    "",
    async ({ query }) => {
      const auditLogs = await db.query.audit.findMany({
        orderBy: { createdAt: "asc" },
        offset: query.offset,
        limit: query.limit,
      });
      return {
        offset: query.offset,
        limit: query.limit,
        data: auditLogs.map(dbToApi),
      };
    },
    {
      detail: {
        summary: "Получить все записи аудита",
      },
      query: QueryPaginationSchema,
      response: {
        200: paginated(ApiAuditSelectSchema),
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
