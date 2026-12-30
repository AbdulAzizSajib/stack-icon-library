import "./env";
import { execSync } from "node:child_process";

// env.ts has already checked the URL and set DATABASE_URL to the test database.
execSync("npx prisma migrate deploy", { stdio: "inherit" });
