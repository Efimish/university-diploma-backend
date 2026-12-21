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
