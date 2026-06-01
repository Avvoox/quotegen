import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getOrCreateCompany } from "@/features/company/actions";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { NavLinks } from "@/features/nav/nav-links";
import { OnboardingGuide } from "@/features/onboarding/onboarding-modal";
import { FileText } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  const company = await getOrCreateCompany();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-2.5">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold">
            <FileText className="h-4 w-4" />
            QuoteGen
          </Link>
          <NavLinks />
        </div>
        <div className="flex items-center gap-3">
          <OnboardingGuide />
          <SignOutButton />
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
