import { Elysia } from "elysia";
import { bearer } from "@elysia/bearer";
import { jwt } from "@elysia/jwt";
import { HttpError, HttpErrorSchema } from "@/error";
import { db } from "@/db";
import { env } from "@/env";
import argon2 from "argon2";
import {
  ClaimsSchema,
  CredentialsSchema,
  TokenObjectSchema,
} from "./auth.model";
import { ApiUserSelectSchema, dbToApi } from "@/modules/users/users.model";

export const authController = new Elysia({ prefix: "auth" })
  .use(bearer())
  .use(
    jwt({
      secret: env.JWT_SECRET,
      // schema: ClaimsSchema,
    }),
  )
  .post(
    "login",
    async ({ body, jwt }) => {
      const user = await db.query.users.findFirst({
        where: { username: body.username },
      });
      if (!user) throw new HttpError(400, "Неверные данные");
      const isPasswordCorrect = await argon2.verify(
        user.passwordHash,
        body.password,
      );
      if (!isPasswordCorrect) throw new HttpError(400, "Неверные данные");
      const token = await jwt.sign({ sub: user.id });
      return { token };
    },
    {
      detail: {
        summary: "Вход в систему",
      },
      body: CredentialsSchema,
      response: {
        200: TokenObjectSchema,
        400: HttpErrorSchema,
      },
    },
  )
  .get(
    "check",
    async ({ bearer, jwt }) => {
      if (!bearer) throw new HttpError(401, "Не передан токен");
      const claims = await jwt.verify(bearer);
      if (!claims) throw new HttpError(401, "Невалидный токен");
      const { data } = ClaimsSchema.safeParse(claims);
      if (!data) throw new HttpError(401, "Невалидные claims");
      const user = await db.query.users.findFirst({
        with: { employee: true },
        where: { id: data.sub },
      });
      if (!user) throw new HttpError(401, "Невалидный claims.sub");
      return dbToApi(user);
    },
    {
      detail: {
        summary: "Получить текущего пользователя на основе JWT",
      },
      response: {
        200: ApiUserSelectSchema,
        401: HttpErrorSchema,
      },
    },
  );
