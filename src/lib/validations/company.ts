import { z } from "zod";

// Common ISO 4217 codes the picker offers; any 3-letter uppercase code is accepted.
export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AUD", "CAD", "AED"] as const;

export const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(120),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code"),
  // Form collects a human percentage (e.g. 18 or 18.5); we convert to basis points server-side.
  defaultTaxRatePercent: z
    .coerce.number()
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100%"),
  logoUrl: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  website: z.string().trim().url("Must be a valid URL (include https://)").optional().or(z.literal("")),
});

export type CompanyInput = z.infer<typeof companySchema>;

// Percentage <-> basis points helpers (single source of truth).
export const percentToBasisPoints = (pct: number) => Math.round(pct * 100);
export const basisPointsToPercent = (bp: number) => bp / 100;
