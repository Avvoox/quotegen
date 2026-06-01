"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  quotationFormSchema,
  type QuotationFormInput,
} from "@/lib/validations/quotation";
import { createQuotation, updateQuotation } from "./actions";
import { computeQuote, formatMoney, toCents } from "@/lib/money";
import { percentToBasisPoints } from "@/lib/validations/company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Globe, X } from "lucide-react";

type ClientOption = { id: string; name: string };

type Props = {
  clients: ClientOption[];
  currency: string;
  quotationId?: string;
  defaultValues: QuotationFormInput;
};

function toInputDate(d: Date | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function QuotationBuilder({ clients, currency, quotationId, defaultValues }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showWebsite, setShowWebsite] = useState(Boolean(defaultValues.website));
  const isEdit = Boolean(quotationId);

  const form = useForm<QuotationFormInput>({
    resolver: zodResolver(quotationFormSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lineItems",
  });

  // Live totals — mirrors the server math module for instant preview.
  const watched = useWatch({ control: form.control });
  const preview = computeQuote({
    lineItems: (watched.lineItems ?? []).map((li) => ({
      quantity: Number(li?.quantity) || 0,
      unitPrice: toCents(Number(li?.unitPrice) || 0),
    })),
    taxRate: percentToBasisPoints(Number(watched.taxRatePercent) || 0),
    discountType: (watched.discountType as "FLAT" | "PERCENT") ?? "FLAT",
    discount:
      watched.discountType === "PERCENT"
        ? percentToBasisPoints(Number(watched.discountValue) || 0)
        : toCents(Number(watched.discountValue) || 0),
  });

  function onSubmit(values: QuotationFormInput) {
    setServerError(null);
    startTransition(async () => {
      const res = isEdit
        ? await updateQuotation(quotationId!, values)
        : await createQuotation(values);
      if (res.ok) {
        const dest = !isEdit && res.data?.id
          ? `/dashboard/quotations/${res.data.id}`
          : "/dashboard/quotations";
        router.push(dest);
        router.refresh();
      } else {
        setServerError(res.error);
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Client + dates */}
          <div className="grid grid-cols-3 gap-4">
            <FormField control={form.control} name="clientId" render={({ field }) => (
              <FormItem>
                <FormLabel>Client</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="issueDate" render={({ field }) => (
              <FormItem>
                <FormLabel>Issue date</FormLabel>
                <FormControl>
                  <Input type="date" value={toInputDate(field.value)} onChange={(e) => field.onChange(e.target.value)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="expiryDate" render={({ field }) => (
              <FormItem>
                <FormLabel>Expiry date</FormLabel>
                <FormControl>
                  <Input type="date" value={toInputDate(field.value)} onChange={(e) => field.onChange(e.target.value || null)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/* Line items */}
          <div>
            <div className="flex items-center justify-between">
              <FormLabel>Line items</FormLabel>
              <Button type="button" variant="outline" size="sm"
                onClick={() => append({ description: "", quantity: 1, unitPrice: 0 })}>
                Add line
              </Button>
            </div>
            {form.formState.errors.lineItems?.root && (
              <p className="mt-1 text-sm text-red-600">{form.formState.errors.lineItems.root.message}</p>
            )}
            <div className="mt-2">
              {/* Column headers */}
              <div className="mb-1 grid grid-cols-[1fr_90px_120px_110px_40px] gap-2">
                <span className="text-xs font-medium text-muted-foreground">Description</span>
                <span className="text-xs font-medium text-muted-foreground">Qty</span>
                <span className="text-xs font-medium text-muted-foreground">Unit price</span>
                <span className="text-xs font-medium text-muted-foreground text-right">Total</span>
                <span />
              </div>
              <div className="space-y-2">
                {fields.map((row, i) => (
                  <div key={row.id} className="grid grid-cols-[1fr_90px_120px_110px_40px] items-start gap-2">
                    <FormField control={form.control} name={`lineItems.${i}.description`} render={({ field }) => (
                      <FormItem>
                        <FormControl><Input placeholder="Service description" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`lineItems.${i}.quantity`} render={({ field }) => (
                      <FormItem>
                        <FormControl><Input type="number" min="1" placeholder="Qty" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`lineItems.${i}.unitPrice`} render={({ field }) => (
                      <FormItem>
                        <FormControl><Input type="number" step="0.01" min="0" placeholder="Unit price" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="pt-2 text-right text-sm tabular-nums">
                      {formatMoney(preview.lineTotals[i] ?? 0, currency)}
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="mt-0.5 text-muted-foreground hover:text-destructive"
                      onClick={() => fields.length > 1 && remove(i)} disabled={fields.length === 1}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tax + discount */}
          <div className="grid grid-cols-3 gap-4">
            <FormField control={form.control} name="taxRatePercent" render={({ field }) => (
              <FormItem>
                <FormLabel>Tax rate (%)</FormLabel>
                <FormControl><Input type="number" step="0.01" min="0" max="100" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="discountType" render={({ field }) => (
              <FormItem>
                <FormLabel>Discount type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="FLAT">Flat ({currency})</SelectItem>
                    <SelectItem value="PERCENT">Percent (%)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="discountValue" render={({ field }) => (
              <FormItem>
                <FormLabel>Discount value</FormLabel>
                <FormControl><Input type="number" step="0.01" min="0" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/* Notes + terms */}
          <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes</FormLabel>
                <FormControl><Textarea rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="terms" render={({ field }) => (
              <FormItem>
                <FormLabel>Terms</FormLabel>
                <FormControl><Textarea rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/* Website */}
          {showWebsite ? (
            <FormField control={form.control} name="website" render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Website</FormLabel>
                  <button
                    type="button"
                    onClick={() => { setShowWebsite(false); field.onChange(""); }}
                    className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Remove
                  </button>
                </div>
                <FormControl>
                  <Input type="url" placeholder="https://yourwebsite.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-muted-foreground"
              onClick={() => setShowWebsite(true)}
            >
              <Globe className="h-3.5 w-3.5" />
              Add website
            </Button>
          )}
        </div>

        {/* Totals sidebar */}
        <aside className="h-fit space-y-3 rounded-lg border p-4">
          <h2 className="font-semibold">Summary</h2>
          <Row label="Subtotal" value={formatMoney(preview.subtotal, currency)} />
          <Row label="Discount" value={`− ${formatMoney(preview.discountAmount, currency)}`} />
          <Row label="Tax" value={formatMoney(preview.taxAmount, currency)} />
          <div className="border-t pt-2">
            <Row label="Total" value={formatMoney(preview.total, currency)} bold />
          </div>
          {serverError && <p className="text-sm text-red-600">{serverError}</p>}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Saving…" : isEdit ? "Save quotation" : "Create quotation"}
          </Button>
        </aside>
      </form>
    </Form>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between text-sm ${bold ? "font-semibold text-base" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
