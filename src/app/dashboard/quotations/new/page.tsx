import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listClients } from "@/features/clients/actions";
import { getOrCreateCompany } from "@/features/company/actions";
import { basisPointsToPercent } from "@/lib/validations/company";
import { QuotationBuilder } from "@/features/quotations/quotation-builder";
import { Button } from "@/components/ui/button";

export default async function NewQuotationPage() {
  await requireUser();
  const [clients, company] = await Promise.all([listClients(), getOrCreateCompany()]);

  if (clients.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold">New quotation</h1>
        <p className="mt-4 text-muted-foreground">Add a client first to create a quotation.</p>
        <Button asChild className="mt-4"><Link href="/dashboard/clients">Go to clients</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">New quotation</h1>
      <div className="mt-6">
        <QuotationBuilder
          clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          currency={company.currency}
          defaultValues={{
            clientId: "",
            issueDate: new Date(),
            expiryDate: null,
            taxRatePercent: basisPointsToPercent(company.defaultTaxRate),
            discountType: "FLAT",
            discountValue: 0,
            notes: "",
            terms: "",
            website: "",
            lineItems: [{ description: "", quantity: 1, unitPrice: 0 }],
          }}
        />
      </div>
    </div>
  );
}
