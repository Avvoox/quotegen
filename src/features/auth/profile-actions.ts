"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ok, fail, type ActionResult } from "@/lib/action-result";

const profileSchema = z.object({
  name:  z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export async function getProfile() {
  const { id } = await requireUser();
  return prisma.user.findUniqueOrThrow({
    where: { id },
    select: { id: true, name: true, email: true, phone: true },
  });
}

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const { id, email: currentEmail } = await requireUser();

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  const { name, email, phone } = parsed.data;

  if (email !== currentEmail) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) return fail("That email is already in use");
  }

  await prisma.user.update({
    where: { id },
    data: { name, email, phone: phone || null },
  });

  revalidatePath("/dashboard", "layout");
  return ok(undefined);
}
