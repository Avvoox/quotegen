/**
 * Money & calculation core.
 * ALL amounts are integer cents. Percentages are integer basis points (1800 = 18%).
 * This module is the single source of truth for quotation math and is used
 * SERVER-SIDE to compute stored totals. The client may mirror it for live preview,
 * but the server value always wins.
 */

export type DiscountType = "FLAT" | "PERCENT";

export interface LineItemInput {
  quantity: number; // whole units
  unitPrice: number; // cents
}

export interface QuoteMathInput {
  lineItems: LineItemInput[];
  taxRate: number; // basis points
  discountType: DiscountType;
  discount: number; // cents if FLAT, basis points if PERCENT
}

export interface QuoteMathResult {
  lineTotals: number[]; // cents, parallel to input lineItems
  subtotal: number; // cents
  discountAmount: number; // cents (the actual money taken off)
  taxAmount: number; // cents
  total: number; // cents
}

export const lineTotal = (item: LineItemInput): number =>
  Math.round(item.quantity * item.unitPrice);

/**
 * Order of operations: subtotal -> discount -> tax on the discounted base.
 * (Tax is applied after the discount, which is the common convention.)
 */
export function computeQuote(input: QuoteMathInput): QuoteMathResult {
  const lineTotals = input.lineItems.map(lineTotal);
  const subtotal = lineTotals.reduce((sum, n) => sum + n, 0);

  let discountAmount: number;
  if (input.discountType === "PERCENT") {
    discountAmount = Math.round((subtotal * input.discount) / 10_000);
  } else {
    discountAmount = input.discount;
  }
  // Never discount below zero.
  discountAmount = Math.min(Math.max(discountAmount, 0), subtotal);

  const taxableBase = subtotal - discountAmount;
  const taxAmount = Math.round((taxableBase * input.taxRate) / 10_000);
  const total = taxableBase + taxAmount;

  return { lineTotals, subtotal, discountAmount, taxAmount, total };
}

/** Format integer cents into a localized currency string for display. */
export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/** Parse a user-typed decimal amount (e.g. "12.50") into integer cents. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export const fromCents = (cents: number): number => cents / 100;
