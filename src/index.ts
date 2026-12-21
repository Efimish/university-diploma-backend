import { Elysia } from "elysia";
import { node } from "@elysiajs/node";
import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { z } from "zod";
import { HttpError } from "@/error";
import { cropsController } from "@/modules/crops/crops.controller";
import { employeesController } from "@/modules/employees/employees.controller";
import { usersController } from "@/modules/users/users.controller";
import { authController } from "@/modules/auth/auth.controller";
import { auditController } from "@/modules/audit/audit.controller";
import { env } from "@/env";

new Elysia({ adapter: node() })
  .use(
    openapi({
      path: "",
      documentation: {
        info: {
          title: "Диплом API",
          version: "0.0.0",
        },
        components: {
          securitySchemes: {
            bearer: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "JWT",
            },
          },
        },
      },
      mapJsonSchema: {
        zod: z.toJSONSchema,
      },
    }),
  )
  .use(cors())
  .error({ HttpError })
  .onError(({ code, error, status }) => {
    if (code === "HttpError") {
      return status(error.status, error.toJSON());
    }
    // if (code === "UNKNOWN") {
    //   console.error(error);
    //   return status(500, new HttpError(500).toJSON());
    // }
    // console.log("Error code is:", code);
  })
  .get("/health", () => ({ status: "ok" as const }), {
    detail: {
      summary: "Проверка работоспособности",
    },
    response: {
      200: z.object({ status: z.literal("ok") }),
    },
  })
  .use(cropsController)
  .use(employeesController)
  .use(usersController)
  .use(authController)
  .use(auditController)
  .listen(env.PORT);

console.log(`Listening on http://127.0.0.1:${env.PORT}`);
