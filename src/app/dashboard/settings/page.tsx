import { requireUser } from "@/lib/session";
import { getOrCreateCompany } from "@/features/company/actions";
import { basisPointsToPercent } from "@/lib/validations/company";
import { CompanyForm } from "@/features/company/company-form";

export default async function SettingsPage() {
  await requireUser();
  const company = await getOrCreateCompany();

  return (
    <>
      <p className="text-sm text-muted-foreground">
        These details appear on your quotations.
      </p>
      <div className="mt-6">
        <CompanyForm
          defaultValues={{
            name: company.name,
            address: company.address ?? "",
            currency: company.currency,
            defaultTaxRatePercent: basisPointsToPercent(company.defaultTaxRate),
            logoUrl: company.logoUrl ?? "",
            website: company.website ?? "",
          }}
        />
      </div>
    </>
  );
}
