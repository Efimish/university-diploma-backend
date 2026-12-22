import { Elysia } from "elysia";
import { z } from "zod";
import { HttpError, HttpErrorSchema } from "@/error";
import {
  ApiEmployeeInsertSchema,
  ApiEmployeeSelectSchema,
  dbToApi,
  apiToDb,
} from "./employees.model";
import { QueryPaginationSchema, paginated } from "@/modules/pagination";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

const employeeNotFoundError = new HttpError(404, "Сотрудник не найден");

export const employeesController = new Elysia({ prefix: "employees" })
  .get(
    "",
    async ({ query }) => {
      const employees = await db.query.employees.findMany({
        orderBy: { name: "asc" },
        offset: query.offset,
        limit: query.limit,
      });
      return {
        offset: query.offset,
        limit: query.limit,
        data: employees.map(dbToApi),
      };
    },
    {
      detail: {
        summary: "Получить всех сотрудников",
      },
      query: QueryPaginationSchema,
      response: {
        200: paginated(ApiEmployeeSelectSchema),
      },
    },
  )
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const employee = await db.query.employees.findFirst({
        where: { id },
      });
      if (!employee) throw employeeNotFoundError;
      return dbToApi(employee);
    },
    {
      detail: {
        summary: "Получить сотрудника по ID",
      },
      params: z.object({ id: z.guid() }),
      response: {
        200: ApiEmployeeSelectSchema,
        404: HttpErrorSchema,
      },
    },
  )
  .post(
    "",
    async ({ body }) => {
      return await db.transaction(async (db) => {
        const [{ id }] = await db
          .insert(schema.employees)
          .values(apiToDb(body))
          .returning();

        const employee = await db.query.employees.findFirst({
          where: { id },
        });
        // impossible
        if (!employee) throw new HttpError(500);

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "create",
          tableName: "employees",
          recordId: employee.id,
          jsonAfter: employee,
        });

        return dbToApi(employee);
      });
    },
    {
      detail: {
        summary: "Создать сотрудника",
      },
      body: ApiEmployeeInsertSchema,
      response: {
        200: ApiEmployeeSelectSchema,
      },
    },
  )
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      return await db.transaction(async (db) => {
        const oldEmployee = await db.query.employees.findFirst({
          where: { id },
        });
        if (!oldEmployee) throw employeeNotFoundError;

        await db
          .update(schema.employees)
          .set(apiToDb(body))
          .where(eq(schema.employees.id, id));

        const newEmployee = await db.query.employees.findFirst({
          where: { id },
        });
        // impossible
        if (!newEmployee) throw employeeNotFoundError;

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "update",
          tableName: "employees",
          recordId: oldEmployee.id,
          jsonBefore: oldEmployee,
          jsonAfter: newEmployee,
        });

        return dbToApi(newEmployee);
      });
    },
    {
      detail: {
        summary: "Редактировать сотрудника",
      },
      params: z.object({ id: z.guid() }),
      body: ApiEmployeeInsertSchema,
      response: {
        200: ApiEmployeeSelectSchema,
        404: HttpErrorSchema,
      },
    },
  )
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      return await db.transaction(async (db) => {
        const employee = await db.query.employees.findFirst({
          where: { id },
        });
        if (!employee) throw employeeNotFoundError;

        await db.delete(schema.employees).where(eq(schema.employees.id, id));

        await db.insert(schema.audit).values({
          // userId: ?,
          severity: "info",
          action: "delete",
          tableName: "employees",
          recordId: employee.id,
          jsonBefore: employee,
        });

        return dbToApi(employee);
      });
    },
    {
      detail: {
        summary: "Удалить сотрудника",
      },
      params: z.object({ id: z.guid() }),
      response: {
        200: ApiEmployeeSelectSchema,
        404: HttpErrorSchema,
      },
    },
  );
