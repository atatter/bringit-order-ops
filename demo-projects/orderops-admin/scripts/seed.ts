#!/usr/bin/env bun
import { createDatabase } from "@/db/client";
import { seedDatabase } from "@/db/seed";

const db = createDatabase();
seedDatabase(db);
console.log("✓ seed inserted");
