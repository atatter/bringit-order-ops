import { Database } from "bun:sqlite";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as schema from "./schema";

export type AppDatabase = BunSQLiteDatabase<typeof schema>;

export function resolveDatabasePath(): string {
  const url = process.env.DATABASE_URL ?? "./data/orderops.db";
  if (url === ":memory:") return url;
  return resolve(process.cwd(), url);
}

function ensureDir(path: string) {
  if (path === ":memory:") return;
  mkdirSync(dirname(path), { recursive: true });
}

export function createDatabase(path?: string): AppDatabase {
  const dbPath = path ?? resolveDatabasePath();
  ensureDir(dbPath);
  const sqlite = new Database(dbPath);
  sqlite.exec("PRAGMA foreign_keys = ON;");
  if (dbPath !== ":memory:") sqlite.exec("PRAGMA journal_mode = WAL;");
  return drizzle(sqlite, { schema });
}

let cached: AppDatabase | undefined;

/**
 * Process-singleton handle for the development/runtime database.
 * Tests should call createDatabase(":memory:") instead.
 */
export function getDatabase(): AppDatabase {
  if (!cached) cached = createDatabase();
  return cached;
}
