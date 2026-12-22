import { z } from "zod";

export const QueryPaginationSchema = z.object({
  offset: z.coerce.number().int().min(0).default(0).describe("Отступ"),
  limit: z.coerce.number().int().min(1).max(100).default(20).describe("Лимит"),
});

export const paginated = <T extends z.ZodObject>(item: T) =>
  z.object({
    offset: z.int().min(0).describe("Отступ"),
    limit: z.int().min(1).max(100).describe("Лимит"),
    data: item.array().describe("Список"),
  });

export const createSortSchema = <
  const T extends readonly [string, ...string[]],
>(
  fields: T,
  defaultField: T[number],
) =>
  z.object({
    orderBy: z
      .enum(fields)
      .default(defaultField)
      .describe("Поле для сортировки"),
    orderDir: z
      .enum(["asc", "desc"])
      .default("asc")
      .describe(
        "Направление сортировки (asc — по возрастанию, desc — по убыванию)",
      ),
  });

const Test = QueryPaginationSchema.extend(
  createSortSchema(["one", "two"], "one").shape,
);
