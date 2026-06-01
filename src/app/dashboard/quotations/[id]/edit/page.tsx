import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { listClients } from "@/features/clients/actions";
import { getOrCreateCompany } from "@/features/company/actions";
import { getQuotation } from "@/features/quotations/actions";
import { basisPointsToPercent } from "@/lib/validations/company";
import { fromCents } from "@/lib/money";
import { QuotationBuilder } from "@/features/quotations/quotation-builder";

export default async function EditQuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const [quote, clients, company] = await Promise.all([
    getQuotation(id),
    listClients(),
    getOrCreateCompany(),
  ]);

  if (!quote) notFound(); // ownership miss -> 404

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Edit {quote.quoteNumber}</h1>
      <div className="mt-6">
        <QuotationBuilder
          quotationId={quote.id}
          clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          currency={company.currency}
          defaultValues={{
            clientId: quote.clientId,
            issueDate: quote.issueDate,
            expiryDate: quote.expiryDate,
            taxRatePercent: basisPointsToPercent(quote.taxRate),
            discountType: quote.discountType,
            discountValue:
              quote.discountType === "PERCENT"
                ? basisPointsToPercent(quote.discount)
                : fromCents(quote.discount),
            notes: quote.notes ?? "",
            terms: quote.terms ?? "",
            website: quote.website ?? "",
            lineItems: quote.lineItems.map((li) => ({
              description: li.description,
              quantity: li.quantity,
              unitPrice: fromCents(li.unitPrice),
            })),
          }}
        />
      </div>
    </div>
  );
}
