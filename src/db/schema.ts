import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const crops = pgTable("crops", {
  id: uuid().defaultRandom().primaryKey(),
  title: text().unique().notNull(),
  isEmployeePickingOpen: boolean().default(false).notNull(),
  isSelfPickingOpen: boolean().default(false).notNull(),
  employeePricePerKg: integer().notNull(),
  selfPickingPricePerKg: integer().notNull(),
});

export const employees = pgTable("employees", {
  id: uuid().defaultRandom().primaryKey(),
  role: text({
    enum: [
      "председатель кооператива",
      "агроном",
      "бригадир самосбора",
      "бригадир работников",
      "сборщик",
    ],
  }).notNull(),
  name: text().notNull(),
  /** Если false - уволен */
  active: boolean().default(true).notNull(),
  createdAt: timestamp().defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: uuid().defaultRandom().primaryKey(),
  employeeId: uuid()
    .references(() => employees.id)
    .notNull(),
  username: text().notNull().unique(),
  passwordHash: text().notNull(),
});

export const weighingEmployees = pgTable("weighing_employees", {
  id: uuid().defaultRandom().primaryKey(),
  cropId: uuid()
    .references(() => crops.id)
    .notNull(),
  employeeId: uuid()
    .references(() => employees.id)
    .notNull(),
  weightNettoGrams: integer().array().notNull(),
  weightContainersGrams: integer().array().notNull(),
  time: timestamp().defaultNow().notNull(),
  price: integer().notNull(), // денормализация (в случае если цена изменится)
});

export const weighingClients = pgTable("weighing_clients", {
  id: uuid().defaultRandom().primaryKey(),
  cropId: uuid()
    .references(() => crops.id)
    .notNull(),
  name: text().notNull(),
  weightNettoGrams: integer().array().notNull(),
  weightContainersGrams: integer().array().notNull(),
  time: timestamp().defaultNow().notNull(),
  price: integer().notNull(), // денормализация (в случае если цена изменится)
  paymentType: text({ enum: ["cash", "card", "qr"] }).notNull(),
});

export const audit = pgTable("audit", {
  id: uuid().defaultRandom().primaryKey(),
  userId: uuid().references(() => users.id),
  severity: text({
    enum: ["info", "low", "medium", "high", "critical"],
  }).notNull(),
  action: text({
    enum: ["create", "update", "delete"],
  }).notNull(),
  /** @example "users" */
  tableName: text().notNull(),
  recordId: uuid().notNull(),
  jsonBefore: jsonb().$type<Record<string, unknown>>(),
  jsonAfter: jsonb().$type<Record<string, unknown>>(),
  createdAt: timestamp().defaultNow().notNull(),
  // TODO: maybe add ip address and user agent?
});
