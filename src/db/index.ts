import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema/index";

const isProduction = process.env.NODE_ENV === "production";
const databaseUrl = process.env.DATABASE_URL || "file:./local.db";

const client = createClient({
  url: databaseUrl,
  authToken: isProduction ? process.env.DATABASE_AUTH_TOKEN : undefined,
});

export const db = drizzle(client, { schema });

export { schema };
