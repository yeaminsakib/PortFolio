"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";
import { getClientIp, isLimited, rateLimit } from "@/lib/rate-limit";
import { loginSchema, type ActionState } from "@/lib/validations";

// Hash compared against when the email does not exist, so response timing stays similar.
let dummyHash: string | undefined;
async function getDummyHash() {
  dummyHash ??= await bcrypt.hash("not-a-real-password", 12);
  return dummyHash;
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ip = getClientIp(await headers());
  const limit = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return { error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.` };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const accountKey = `login-fail:${parsed.data.email.toLowerCase()}`;
  if (isLimited(accountKey, 10)) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) {
    rateLimit(accountKey, 10, 15 * 60 * 1000);
    return { error: "Invalid email or password." };
  }

  await createSession(user);

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
