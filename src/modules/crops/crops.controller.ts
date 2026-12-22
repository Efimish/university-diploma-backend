import { Elysia } from "elysia";
import { z } from "zod";
import { HttpError, HttpErrorSchema } from "@/error";
import {
  ApiCropInsertSchema,
  ApiCropSelectSchema,
  dbToApi,
  apiToDb,
} from "./crops.model";
import { QueryPaginationSchema, paginated } from "@/modules/pagination";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

const cropNotFoundError = new HttpError(404, "Культура не найдена");

export const cropsController = new Elysia({ prefix: "crops" })
  .get(
    "",
    async ({ query }) => {
      const crops = await db.query.crops.findMany({
        orderBy: { title: "asc" },
        offset: query.offset,
        limit: query.limit,
      });
      return {
        offset: query.offset,
        limit: query.limit,
        data: crops.map(dbToApi),
      };
    },
    {
      detail: {
        summary: "Получить все культуры",
      },
      query: QueryPaginationSchema,
      response: {
        200: paginated(ApiCropSelectSchema),
      },
    },
  )
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const crop = await db.query.crops.findFirst({
        where: { id },
      });
      if (!crop) throw cropNotFoundError;
      return dbToApi(crop);
    },
    {
      detail: {
        summary: "Получить культуру по ID",
      },
      params: z.object({ id: z.guid() }),
      response: {
        200: ApiCropSelectSchema,
        404: HttpErrorSchema,
      },
    },
  )
  .post(
    "",
    async ({ body }) => {
      return await db.transaction(async (db) => {
        const [{ id }] = await db
          .insert(schema.crops)
          .values(apiToDb(body))
          .returning();

        const crop = await db.query.crops.findFirst({
          where: { id },
        });
        // impossible
        if (!crop) throw new HttpError(500);

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "create",
          tableName: "crops",
          recordId: crop.id,
          jsonAfter: crop,
        });

        return dbToApi(crop);
      });
    },
    {
      detail: {
        summary: "Создать культуру",
      },
      body: ApiCropInsertSchema,
      response: {
        200: ApiCropSelectSchema,
      },
    },
  )
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      return await db.transaction(async (db) => {
        const oldCrop = await db.query.crops.findFirst({
          where: { id },
        });
        if (!oldCrop) throw cropNotFoundError;

        await db
          .update(schema.crops)
          .set(apiToDb(body))
          .where(eq(schema.crops.id, id));

        const newCrop = await db.query.crops.findFirst({
          where: { id },
        });
        // impossible
        if (!newCrop) throw cropNotFoundError;

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "update",
          tableName: "crops",
          recordId: oldCrop.id,
          jsonBefore: oldCrop,
          jsonAfter: newCrop,
        });

        return dbToApi(newCrop);
      });
    },
    {
      detail: {
        summary: "Редактировать культуру",
      },
      params: z.object({ id: z.guid() }),
      body: ApiCropInsertSchema,
      response: {
        200: ApiCropSelectSchema,
        404: HttpErrorSchema,
      },
    },
  )
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      return await db.transaction(async (db) => {
        const crop = await db.query.crops.findFirst({
          where: { id },
        });
        if (!crop) throw cropNotFoundError;

        await db.delete(schema.crops).where(eq(schema.crops.id, id));

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "delete",
          tableName: "crops",
          recordId: crop.id,
          jsonBefore: crop,
        });

        return dbToApi(crop);
      });
    },
    {
      detail: {
        summary: "Удалить культуру",
      },
      params: z.object({ id: z.guid() }),
      response: {
        200: ApiCropSelectSchema,
        404: HttpErrorSchema,
      },
    },
  );
