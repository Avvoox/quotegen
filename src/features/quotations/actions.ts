"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { quotationFormSchema } from "@/lib/validations/quotation";
import { computeQuote, toCents } from "@/lib/money";
import { percentToBasisPoints } from "@/lib/validations/company";
import { nextQuoteNumber } from "./quote-number";
import { ok, fail, type ActionResult } from "@/lib/action-result";

/**
 * Translates validated form input into stored DB shape (cents / basis points)
 * and computes all totals server-side via the money module.
 */
function buildPersistedData(data: ReturnType<typeof quotationFormSchema.parse>) {
  const lineItems = data.lineItems.map((li, i) => ({
    description: li.description,
    quantity: li.quantity,
    unitPrice: toCents(li.unitPrice),
    position: i,
  }));

  const taxRate = percentToBasisPoints(data.taxRatePercent);
  const discount =
    data.discountType === "PERCENT"
      ? percentToBasisPoints(data.discountValue)
      : toCents(data.discountValue);

  const math = computeQuote({
    lineItems: lineItems.map((li) => ({ quantity: li.quantity, unitPrice: li.unitPrice })),
    taxRate,
    discountType: data.discountType,
    discount,
  });

  const lineItemsWithTotals = lineItems.map((li, i) => ({
    ...li,
    lineTotal: math.lineTotals[i],
  }));

  return {
    header: {
      clientId: data.clientId,
      issueDate: data.issueDate,
      expiryDate: data.expiryDate ?? null,
      subtotal: math.subtotal,
      taxRate,
      taxAmount: math.taxAmount,
      discountType: data.discountType,
      discount,
      total: math.total,
      notes: data.notes || null,
      terms: data.terms || null,
      website: data.website || null,
    },
    lineItems: lineItemsWithTotals,
  };
}

export async function createQuotation(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();

  const parsed = quotationFormSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  // Verify the client belongs to this user before linking.
  const client = await prisma.client.findFirst({
    where: { id: parsed.data.clientId, userId: user.id },
    select: { id: true },
  });
  if (!client) return fail("Client not found");

  const { header, lineItems } = buildPersistedData(parsed.data);

  let id: string;
  try {
    id = await prisma.$transaction(async (tx) => {
      const quoteNumber = await nextQuoteNumber(tx, user.id);
      const quote = await tx.quotation.create({
        data: {
          userId: user.id,
          quoteNumber,
          status: "DRAFT",
          ...header,
          lineItems: { create: lineItems },
        },
        select: { id: true },
      });
      return quote.id;
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return fail(`Failed to save quotation: ${msg}`);
  }

  revalidatePath("/dashboard/quotations");
  return ok({ id });
}

export async function updateQuotation(
  id: string,
  input: unknown
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = quotationFormSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Validation failed", parsed.error.flatten().fieldErrors);
  }

  // Ownership check on both the quote and the target client.
  const existing = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  });
  if (!existing) return fail("Quotation not found");

  const client = await prisma.client.findFirst({
    where: { id: parsed.data.clientId, userId: user.id },
    select: { id: true },
  });
  if (!client) return fail("Client not found");

  const { header, lineItems } = buildPersistedData(parsed.data);

  try {
    await prisma.$transaction(async (tx) => {
      // Replace line items wholesale (simplest correct approach for an editable list).
      await tx.lineItem.deleteMany({ where: { quotationId: id } });
      await tx.quotation.update({
        where: { id },
        data: { ...header, lineItems: { create: lineItems } },
      });
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return fail(`Failed to save quotation: ${msg}`);
  }

  revalidatePath("/dashboard/quotations");
  revalidatePath(`/dashboard/quotations/${id}`);
  return ok(undefined);
}

/** Ownership-scoped fetch of one quote with its items, for the edit page. */
export async function getQuotation(id: string) {
  const user = await requireUser();
  return prisma.quotation.findFirst({
    where: { id, userId: user.id },
    include: { lineItems: { orderBy: { position: "asc" } }, client: true },
  });
}

export async function listQuotations() {
  const user = await requireUser();
  return prisma.quotation.findMany({
    where: { userId: user.id },
    include: { client: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateQuotationStatus(
  id: string,
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED"
): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  });
  if (!existing) return fail("Quotation not found");
  await prisma.quotation.update({ where: { id }, data: { status } });
  revalidatePath("/dashboard/quotations");
  revalidatePath(`/dashboard/quotations/${id}`);
  return ok(undefined);
}

export async function deleteQuotation(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  });
  if (!existing) return fail("Quotation not found");
  await prisma.quotation.delete({ where: { id } });
  revalidatePath("/dashboard/quotations");
  return ok(undefined);
}

export async function createQuotationAndRedirect(input: unknown) {
  const res = await createQuotation(input);
  if (res.ok) redirect(`/dashboard/quotations/${res.data.id}`);
  return res;
}
