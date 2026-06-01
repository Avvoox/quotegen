"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  companySchema,
  percentToBasisPoints,
} from "@/lib/validations/company";
import { Prisma } from "@prisma/client";
import { ok, fail, type ActionResult } from "@/lib/action-result";

/**
 * Returns the current user's Company, creating an empty one on first access.
 * Called from the settings page loader and on first login.
 */
export async function getOrCreateCompany() {
  const user = await requireUser();

  const fallbackName = user.email?.split("@")[0] ?? "My Company";

  try {
    return await prisma.company.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, name: fallbackName },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return prisma.company.findUniqueOrThrow({ where: { userId: user.id } });
    }
    throw e;
  }
}

export async function updateCompany(input: unknown): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = companySchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  const { name, address, currency, defaultTaxRatePercent, logoUrl, website } = parsed.data;

  await prisma.company.upsert({
    where: { userId: user.id },
    update: {
      name,
      address: address || null,
      currency,
      defaultTaxRate: percentToBasisPoints(defaultTaxRatePercent),
      logoUrl: logoUrl || null,
      website: website || null,
    },
    create: {
      userId: user.id,
      name,
      address: address || null,
      currency,
      defaultTaxRate: percentToBasisPoints(defaultTaxRatePercent),
      logoUrl: logoUrl || null,
      website: website || null,
    },
  });

  revalidatePath("/dashboard", "layout");
  return ok(undefined);
}
