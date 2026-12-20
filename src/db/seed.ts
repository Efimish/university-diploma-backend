import { getTableName, sql } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";
import { seed } from "drizzle-seed";
import { db, schema } from ".";
import argon2 from "argon2";

const reset = async () => {
  const tables = Object.values(schema)
    .filter((item) => item instanceof PgTable)
    .map((table) => `"${getTableName(table)}"`);

  if (tables.length > 0) {
    await db.execute(
      sql.raw(`truncate table ${tables.join(",")} restart identity cascade;`),
    );
  }
};

const passwordHash = await argon2.hash("123");

await reset();

// Культуры (пока заносим по-другому)
/*
await db.insert(schema.crops).values([
  {
    title: "Жимолость",
    internalPricePerKg: 100,
    externalPricePerKg: 400,
  },
  {
    title: "Земляника",
    internalPricePerKg: 50,
    externalPricePerKg: 300,
  },
  {
    title: "Малина",
    internalPricePerKg: 90,
    externalPricePerKg: 500,
  },
  {
    title: "Черная смородина",
    internalPricePerKg: 50,
    externalPricePerKg: 400,
  },
  {
    title: "Красная смородина",
    internalPricePerKg: 70,
    externalPricePerKg: 250,
  },
  {
    title: "Крыжовник",
    internalPricePerKg: 60,
    externalPricePerKg: 250,
  },
  {
    title: "Вишня",
    internalPricePerKg: 40,
    externalPricePerKg: 200,
  },
  {
    title: "Облепиха",
    internalPricePerKg: 100,
    externalPricePerKg: 600,
  },
]);
*/

// Все остальное
await seed(db, schema).refine((f) => ({
  crops: {
    count: 8,
    columns: {
      title: f.valuesFromArray({
        values: [
          "Жимолость",
          "Земляника",
          "Малина",
          "Черная смородина",
          "Красная смородина",
          "Крыжовник",
          "Вишня",
          "Облепиха",
        ],
        isUnique: true,
      }),
      internalPricePerKg: f.int({ minValue: 50, maxValue: 500 }),
      externalPricePerKg: f.int({ minValue: 60, maxValue: 600 }),
    },
  },
  employees: {
    count: 100,
    columns: {
      role: f.valuesFromArray({
        values: [
          {
            values: ["председатель кооператива", "агроном"],
            weight: 0.1, // по 1
          },
          {
            values: ["бригадир самосбора", "бригадир работников"],
            weight: 0.3, // по 2 каждого
          },
          {
            values: ["сборщик"],
            weight: 0.6, // 20 штук
          },
        ],
      }),
      type: f.valuesFromArray({
        values: [
          {
            values: ["постоянный"],
            weight: 0.8,
          },
          {
            values: ["временный"],
            weight: 0.2, // 4 временных
          },
        ],
      }),
    },
  },
  users: {
    count: 20,
    columns: {
      passwordHash: f.valuesFromArray({ values: [passwordHash] }),
    },
  },
}));
