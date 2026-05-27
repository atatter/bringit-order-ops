#!/usr/bin/env bun
import { createDatabase } from "@/db/client";
import { runMigrations } from "@/db/migrator";

const db = createDatabase();
runMigrations(db);
console.log("✓ migrations applied");
