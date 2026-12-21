import { z } from "zod";

export const ClaimsSchema = z
  .object({
    sub: z.guid().describe("ID пользователя"),
  })
  .describe("Поля JWT");

export const CredentialsSchema = z
  .object({
    username: z.string().describe("Имя пользователя"),
    password: z.string().describe("Пароль пользователя"),
  })
  .describe("Реквизиты для входа");

export const TokenObjectSchema = z
  .object({
    token: z.jwt().describe("JWT-токен"),
  })
  .describe("Ответ с JWT-токеном");
