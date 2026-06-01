"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { clientSchema } from "@/lib/validations/client";
import { ok, fail, type ActionResult } from "@/lib/action-result";

const REVALIDATE = "/dashboard/clients";

function normalize(d: {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}) {
  return {
    name: d.name,
    company: d.company || null,
    email: d.email || null,
    phone: d.phone || null,
    address: d.address || null,
  };
}

export async function createClient(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  const client = await prisma.client.create({
    data: { userId: user.id, ...normalize(parsed.data) },
    select: { id: true },
  });

  revalidatePath(REVALIDATE);
  return ok({ id: client.id });
}

export async function updateClient(
  id: string,
  input: unknown
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = clientSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  // Ownership enforced in the WHERE clause: updateMany scoped by userId means
  // another user's id simply matches 0 rows — no cross-tenant writes possible.
  const res = await prisma.client.updateMany({
    where: { id, userId: user.id },
    data: normalize(parsed.data),
  });
  if (res.count === 0) return fail("Client not found");

  revalidatePath(REVALIDATE);
  return ok(undefined);
}

export async function deleteClient(id: string): Promise<ActionResult> {
  const user = await requireUser();

  try {
    const res = await prisma.client.deleteMany({
      where: { id, userId: user.id }, // ownership-scoped delete
    });
    if (res.count === 0) return fail("Client not found");
  } catch (e) {
    // FK Restrict from Quotation.client blocks deleting clients that have quotes.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
      return fail("Cannot delete a client that has quotations");
    }
    throw e;
  }

  revalidatePath(REVALIDATE);
  return ok(undefined);
}

/** Ownership-scoped read used by the list page. */
export async function listClients() {
  const user = await requireUser();
  return prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
}
