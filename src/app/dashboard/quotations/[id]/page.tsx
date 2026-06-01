import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getQuotation } from "@/features/quotations/actions";
import { getOrCreateCompany } from "@/features/company/actions";
import { StatusBadge } from "@/features/quotations/status-badge";
import { StatusActions } from "@/features/quotations/status-actions";
import { formatMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Pencil } from "lucide-react";

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const [quote, company] = await Promise.all([
    getQuotation(id),
    getOrCreateCompany(),
  ]);

  if (!quote) notFound();

  const fmt = (cents: number) => formatMoney(cents, company.currency);

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{quote.quoteNumber}</h1>
            <StatusBadge status={quote.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Client: <span className="font-medium text-foreground">{quote.client.name}</span>
            {quote.client.email && (
              <span className="ml-1 text-muted-foreground">({quote.client.email})</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <a href={`/api/quotations/${quote.id}/pdf`} download>
              <Download className="mr-1.5 h-4 w-4" />
              Export PDF
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/dashboard/quotations/${quote.id}/edit`}>
              <Pencil className="mr-1.5 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      {/* Status actions */}
      <div className="mt-4">
        <StatusActions
          quotationId={quote.id}
          status={quote.status}
          quoteNumber={quote.quoteNumber}
          clientName={quote.client.name}
          clientEmail={quote.client.email ?? null}
          companyName={company.name}
          total={fmt(quote.total)}
        />
      </div>

      {/* Website */}
      {quote.website && (
        <div className="mt-3">
          <a
            href={quote.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
            {quote.website}
          </a>
        </div>
      )}

      {/* Dates */}
      <div className="mt-6 flex gap-8 text-sm">
        <div>
          <p className="text-muted-foreground">Issue date</p>
          <p className="font-medium">
            {new Date(quote.issueDate).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        {quote.expiryDate && (
          <div>
            <p className="text-muted-foreground">Expiry date</p>
            <p className="font-medium">
              {new Date(quote.expiryDate).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        )}
      </div>

      {/* Line items */}
      <div className="mt-8 rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Unit price</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quote.lineItems.map((li) => (
              <TableRow key={li.id}>
                <TableCell>{li.description}</TableCell>
                <TableCell className="text-right tabular-nums">{li.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(li.unitPrice)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(li.lineTotal)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Totals */}
      <div className="mt-4 flex justify-end">
        <div className="w-64 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{fmt(quote.subtotal)}</span>
          </div>
          {quote.discount > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount</span>
              <span className="tabular-nums">− {fmt(quote.discount)}</span>
            </div>
          )}
          {quote.taxAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span className="tabular-nums">{fmt(quote.taxAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t pt-1.5 font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{fmt(quote.total)}</span>
          </div>
        </div>
      </div>

      {/* Notes / Terms */}
      {(quote.notes || quote.terms) && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {quote.notes && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notes</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{quote.notes}</p>
            </div>
          )}
          {quote.terms && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Terms</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{quote.terms}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-8">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/quotations">← Back to quotations</Link>
        </Button>
      </div>
    </div>
  );
}
