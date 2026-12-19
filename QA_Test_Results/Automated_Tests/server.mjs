// Isolated QA server: copies the real database to prisma/qa.db, creates a throw-away admin
// there, builds the site against that copy and serves it on :3100. The real dev.db is never opened.
// Run from the project root (Playwright does this automatically).
import fs from "node:fs";
import crypto from "node:crypto";
import { execSync, spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const root = process.cwd();
const authDir = `${root}/QA_Test_Results/Automated_Tests/.auth`;
fs.mkdirSync(authDir, { recursive: true });
fs.copyFileSync(`${root}/prisma/dev.db`, `${root}/prisma/qa.db`);

const creds = { email: "qa-admin@example.test", password: crypto.randomBytes(18).toString("base64url") };
const prisma = new PrismaClient({ datasourceUrl: `file:${root.replace(/\\/g, "/")}/prisma/qa.db` });
await prisma.user.deleteMany(); // test copy only: the real account is removed from the copy
await prisma.user.create({ data: { email: creds.email, name: "QA Admin", passwordHash: await bcrypt.hash(creds.password, 12) } });
// a second admin for tests that sign out: signing out revokes every session of that account
await prisma.user.create({ data: { email: "qa-signout@example.test", name: "QA Sign-out", passwordHash: await bcrypt.hash(creds.password, 12) } });
await prisma.contactMessage.deleteMany(); // no real visitor messages in recordings
await prisma.$disconnect();
fs.writeFileSync(`${authDir}/creds.json`, JSON.stringify(creds));

const env = {
  ...process.env,
  DATABASE_URL: "file:./qa.db",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
  AUTH_SECRET: crypto.randomBytes(48).toString("base64"),
  RESEND_API_KEY: "", SMTP_HOST: "", // never send real email from tests
  NEXT_DIST_DIR: ".next-qa",
};
// Next rewrites these two files to point at whichever build folder it used; put them back.
const keep = ["tsconfig.json", "next-env.d.ts"].filter((f) => fs.existsSync(f)).map((f) => [f, fs.readFileSync(f)]);
try {
  execSync("npx next build", { env, stdio: "inherit" });
} finally {
  for (const [f, content] of keep) fs.writeFileSync(f, content);
}
spawn("npx next start -p 3100", { env, stdio: "inherit", shell: true });
