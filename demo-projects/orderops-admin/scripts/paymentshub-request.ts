import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const DEFAULT_PAYMENTSHUB_BASE_URL = "http://localhost:4010";
const DEFAULT_PAYMENTSHUB_API_TOKEN = "demo-payments-token";

loadEnvFile(resolve(process.cwd(), ".env.local"));
loadEnvFile(resolve(process.cwd(), ".env"));

const args = process.argv.slice(2);
const method = args.shift()?.toUpperCase();
const path = args.shift();

if (!method || !path) {
  usage();
}

if (!path.startsWith("/")) {
  fail("Path must start with '/', for example /payments?externalReference=ORD-1001.");
}

const token = configuredToken(process.env.PAYMENTSHUB_API_TOKEN);

const baseUrl = normalizeBaseUrl(
  process.env.PAYMENTSHUB_BASE_URL ?? DEFAULT_PAYMENTSHUB_BASE_URL,
);
const headers = new Headers();
let body: string | undefined;

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];

  if (arg === "--body") {
    body = readRequiredValue(args, (index += 1), "--body");
    continue;
  }

  if (arg === "--header") {
    const rawHeader = readRequiredValue(args, (index += 1), "--header");
    const separator = rawHeader.indexOf(":");
    if (separator === -1) {
      fail("--header must use 'Name: value' format.");
    }

    const name = rawHeader.slice(0, separator).trim();
    const value = rawHeader.slice(separator + 1).trim();
    if (name.toLowerCase() === "authorization") {
      fail("Do not send Authorization manually; this script injects provider auth.");
    }
    headers.set(name, value);
    continue;
  }

  fail(`Unknown argument: ${arg}`);
}

headers.set("authorization", `Bearer ${token}`);
if (body && !headers.has("content-type")) {
  headers.set("content-type", "application/json");
}

const response = await fetch(`${baseUrl}${path}`, {
  method,
  headers,
  body,
  cache: "no-store",
});

console.log(
  JSON.stringify(
    {
      status: response.status,
      ok: response.ok,
      body: await responseBody(response),
    },
    null,
    2,
  ),
);

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;

  const contents = readFileSync(filePath, "utf8");
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(trimmed);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;

    process.env[key] = unquote(rawValue.trim());
  }
}

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}

function readRequiredValue(values: string[], index: number, flag: string): string {
  const value = values[index];
  if (!value) fail(`${flag} requires a value.`);
  return value;
}

async function responseBody(response: Response) {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return text;
}

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

function configuredToken(value: string | undefined): string {
  return value?.trim() || DEFAULT_PAYMENTSHUB_API_TOKEN;
}

function usage(): never {
  fail(`Usage:
  bun run paymentshub:request -- GET /payments?externalReference=ORD-1001
  bun run paymentshub:request -- POST /payments --header 'X-Request-ID: <uuid>' --body '{"externalReference":"ORD-1007"}'

The script uses the fixed demo token unless PAYMENTSHUB_API_TOKEN is set in
.env.local or the process environment.
Do not pass Authorization manually.`);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
