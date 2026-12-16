// Creates the admin login, or changes its password. Run: npm run admin:password
// Only the user table is touched, so projects and posts edited at /admin stay as they are.
import readline from "node:readline";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

process.loadEnvFile(".env");

function ask(question, { hidden = false } = {}) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  let mute = false;
  rl._writeToOutput = (text) => {
    if (!mute) process.stdout.write(text);
  };
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    mute = hidden;
  });
}

const fallback = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
const email = ((await ask(`Admin email [${fallback}]: `)).trim() || fallback).toLowerCase();
if (!email.includes("@")) {
  console.error("A valid email is required.");
  process.exit(1);
}

const password = await ask("New password (10+ characters, stays hidden): ", { hidden: true });
if (password.length < 10) {
  console.error("Password must be at least 10 characters. Nothing was changed.");
  process.exit(1);
}
if (password !== (await ask("Type it again: ", { hidden: true }))) {
  console.error("The two passwords do not match. Nothing was changed.");
  process.exit(1);
}

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash(password, 12);
await prisma.user.upsert({
  where: { email },
  update: { passwordHash },
  create: { email, name: "Yeamin Sakib", passwordHash },
});
await prisma.$disconnect();
console.log(`Admin ready: ${email}. Sign in at http://localhost:3000/admin`);

process.exit(0);
