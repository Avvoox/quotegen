import type { Prisma } from "@prisma/client";

/**
 * Generates the next per-user quote number, e.g. "Q-2026-0007".
 * Runs inside a transaction so the count + insert are consistent; the
 * @@unique([userId, quoteNumber]) constraint is the final safety net against races.
 */
export async function nextQuoteNumber(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `Q-${year}-`;

  const last = await tx.quotation.findFirst({
    where: { userId, quoteNumber: { startsWith: prefix } },
    orderBy: { quoteNumber: "desc" },
    select: { quoteNumber: true },
  });

  const lastSeq = last ? parseInt(last.quoteNumber.slice(prefix.length), 10) : 0;
  const nextSeq = (Number.isFinite(lastSeq) ? lastSeq : 0) + 1;
  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}
