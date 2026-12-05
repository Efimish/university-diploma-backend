import { reset, seed } from "drizzle-seed";
import { db, schema } from ".";
import argon2 from "argon2";

const passwordHash = await argon2.hash("123");

await reset(db, schema);
await seed(db, schema).refine((f) => ({
  crops: {
    count: 10,
    columns: {
      title: f.country(),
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
            weight: 0.1,
          },
          {
            values: ["бригадир самосбора", "бригадир работников"],
            weight: 0.3,
          },
          {
            values: ["сборщик"],
            weight: 0.6,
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
            weight: 0.2,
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
