"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { messageStatusSchema } from "@/lib/validations";

export async function setMessageStatus(id: string, status: string) {
  await requireAdmin();
  const parsed = messageStatusSchema.safeParse(status);
  if (!parsed.success) return;
  await prisma.contactMessage.update({ where: { id }, data: { status: parsed.data } });
  revalidatePath("/admin/inbox");
  revalidatePath("/admin");
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } }).catch(() => null);
  revalidatePath("/admin/inbox");
  revalidatePath("/admin");
}
