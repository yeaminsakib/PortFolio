import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "@/lib/jwt";

const versionKey = (userId: string) => `session:${userId}`;

/** Raised on every sign-out; tokens issued with an older number are refused. */
async function sessionVersion(userId: string): Promise<number> {
  const row = await prisma.setting.findUnique({ where: { key: versionKey(userId) } });
  return (row?.value as { version?: number } | undefined)?.version ?? 0;
}

export async function createSession(user: { id: string; email: string }) {
  const token = await signSession({ sub: user.id, email: user.email, ver: await sessionVersion(user.id) });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const session = await getSession();
  if (session) {
    const value = { version: session.ver + 1 };
    await prisma.setting.upsert({ where: { key: versionKey(session.sub) }, update: { value }, create: { key: versionKey(session.sub), value } });
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  // Make sure the user still exists (e.g. after a password reset via re-seed).
  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { id: true } });
  return user && (await sessionVersion(session.sub)) === session.ver ? session : null;
}

/** Call at the top of every admin page and Server Action. */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
