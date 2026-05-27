import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { resolve } from "node:path";
import type { AppDatabase } from "./client";

export function runMigrations(db: AppDatabase) {
  migrate(db, { migrationsFolder: resolve(process.cwd(), "drizzle") });
}
