#!/usr/bin/env bun
import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const dbPath = resolve(process.cwd(), process.env.DATABASE_URL ?? "./data/orderops.db");
try {
  rmSync(dbPath, { force: true });
  rmSync(`${dbPath}-journal`, { force: true });
  rmSync(`${dbPath}-wal`, { force: true });
  rmSync(`${dbPath}-shm`, { force: true });
} catch {
  /* ignore */
}

function step(label: string, cmd: string, args: string[]) {
  const r = spawnSync(cmd, args, { stdio: "inherit" });
  if (r.status !== 0) {
    console.error(`✗ ${label} failed`);
    process.exit(r.status ?? 1);
  }
}

step("migrate", "bun", ["run", "db:migrate"]);
step("seed", "bun", ["run", "db:seed"]);
console.log("✓ database reset");
