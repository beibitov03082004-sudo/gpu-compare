// Подключается первым: направляет Prisma в отдельную схему, чтобы тесты
// не трогали каталог приложения, и применяет к ней миграции.
import { execFileSync } from "node:child_process";
import path from "node:path";

try { process.loadEnvFile(".env"); } catch { /* .env необязателен: переменные могут быть заданы в окружении */ }

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Задайте TEST_DATABASE_URL (пример в .env.example).");
if (new URL(url).searchParams.get("schema") !== "test") {
  throw new Error("TEST_DATABASE_URL должен содержать schema=test: тесты очищают таблицу Gpu.");
}
process.env.DATABASE_URL = url;

execFileSync(process.execPath, [path.join("node_modules", "prisma", "build", "index.js"), "migrate", "deploy"], {
  env: process.env,
  stdio: ["ignore", "ignore", "inherit"],
});
