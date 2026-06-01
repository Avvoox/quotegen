import { z } from "zod";

// The form works in human-friendly units (decimal prices, percentages).
// Conversion to cents / basis points happens in the server action.
export const lineItemFormSchema = z.object({
  description: z.string().trim().min(1, "Description required").max(300),
  quantity: z.coerce.number().int("Whole numbers only").min(1, "Min 1").max(100000),
  unitPrice: z.coerce.number().min(0, "Cannot be negative").max(10_000_000),
});

export const quotationFormSchema = z.object({
  clientId: z.string().cuid("Select a client"),
  issueDate: z.coerce.date(),
  expiryDate: z.coerce.date().optional().nullable(),
  taxRatePercent: z.coerce.number().min(0).max(100),
  discountType: z.enum(["FLAT", "PERCENT"]),
  // FLAT => currency amount; PERCENT => percentage. Validated loosely here, clamped in math.
  discountValue: z.coerce.number().min(0),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  terms: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string().trim().url("Must be a valid URL (include https://)").optional().or(z.literal("")),
  lineItems: z.array(lineItemFormSchema).min(1, "Add at least one line item"),
}).refine(
  (d) => !d.expiryDate || d.expiryDate >= d.issueDate,
  { message: "Expiry must be on or after issue date", path: ["expiryDate"] }
);

export type LineItemFormInput = z.infer<typeof lineItemFormSchema>;
export type QuotationFormInput = z.infer<typeof quotationFormSchema>;
