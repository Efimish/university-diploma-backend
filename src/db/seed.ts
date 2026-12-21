import { getTableName, sql } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";
import { fakerRU as faker } from "@faker-js/faker";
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

await reset();

// Культуры
const crops = await db
  .insert(schema.crops)
  .values([
    {
      title: "Жимолость",
      employeePricePerKg: 100,
      selfPickingPricePerKg: 400,
    },
    {
      title: "Земляника",
      employeePricePerKg: 50,
      selfPickingPricePerKg: 300,
    },
    {
      title: "Малина",
      employeePricePerKg: 90,
      selfPickingPricePerKg: 500,
    },
    {
      title: "Черная смородина",
      employeePricePerKg: 50,
      selfPickingPricePerKg: 400,
    },
    {
      title: "Красная смородина",
      employeePricePerKg: 70,
      selfPickingPricePerKg: 250,
    },
    {
      title: "Крыжовник",
      employeePricePerKg: 60,
      selfPickingPricePerKg: 250,
    },
    {
      title: "Вишня",
      employeePricePerKg: 40,
      selfPickingPricePerKg: 200,
    },
    {
      title: "Облепиха",
      employeePricePerKg: 100,
      selfPickingPricePerKg: 600,
    },
  ])
  .returning();

// Сотрудники
const [president] = await db
  .insert(schema.employees)
  .values({
    role: "председатель кооператива",
    name: faker.person.fullName(),
  })
  .returning();

const [agronomist] = await db
  .insert(schema.employees)
  .values({
    role: "агроном",
    name: faker.person.fullName(),
  })
  .returning();

const harvestingForemen = await db
  .insert(schema.employees)
  .values(
    Array.from({ length: 2 }, () => ({
      role: "бригадир работников" as const,
      name: faker.person.fullName(),
    })),
  )
  .returning();

const selfAssemblyForemen = await db
  .insert(schema.employees)
  .values(
    Array.from({ length: 2 }, () => ({
      role: "бригадир самосбора" as const,
      name: faker.person.fullName(),
    })),
  )
  .returning();

const pickers = await db
  .insert(schema.employees)
  .values(
    Array.from({ length: 20 }, () => ({
      role: "сборщик" as const,
      name: faker.person.fullName(),
    })),
  )
  .returning();

// Пользователи
const passwordHash = await argon2.hash("123");

const [presidentUser] = await db
  .insert(schema.users)
  .values({
    employeeId: president.id,
    username: faker.internet.username(),
    passwordHash,
  })
  .returning();

const [agronomistUser] = await db
  .insert(schema.users)
  .values({
    employeeId: agronomist.id,
    username: faker.internet.username(),
    passwordHash,
  })
  .returning();

const harvestingForemenUsers = await db
  .insert(schema.users)
  .values(
    harvestingForemen.map((harvestingForeman) => ({
      employeeId: harvestingForeman.id,
      username: faker.internet.username(),
      passwordHash,
    })),
  )
  .returning();

const selfAssemblyForemenUsers = await db
  .insert(schema.users)
  .values(
    selfAssemblyForemen.map((selfAssemblyForeman) => ({
      employeeId: selfAssemblyForeman.id,
      username: faker.internet.username(),
      passwordHash,
    })),
  )
  .returning();
