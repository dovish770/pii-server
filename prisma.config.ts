import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations run through the CLI only, so they use the direct Neon endpoint when
// one is configured: the pooled endpoint cannot create the shadow database that
// `migrate dev` needs. The running app stays on DATABASE_URL (see PrismaService).
const migrationUrl = process.env["DIRECT_URL"] || process.env["DATABASE_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: migrationUrl,
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"] || undefined,
  },
});
