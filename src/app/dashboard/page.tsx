import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listQuotations } from "@/features/quotations/actions";
import { listClients } from "@/features/clients/actions";
import { getOrCreateCompany } from "@/features/company/actions";
import { StatusBadge } from "@/features/quotations/status-badge";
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
import { Plus } from "lucide-react";

export default async function DashboardPage() {
  const user = await requireUser();
  const [quotations, clients, company] = await Promise.all([
    listQuotations(),
    listClients(),
    getOrCreateCompany(),
  ]);

  const stats = {
    total:    quotations.length,
    draft:    quotations.filter((q) => q.status === "DRAFT").length,
    sent:     quotations.filter((q) => q.status !== "DRAFT").length,
    expired:  quotations.filter((q) => q.status === "EXPIRED").length,
  };
  const recent = quotations.slice(0, 5);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{company.name}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/quotations/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New quotation
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total quotes", value: stats.total },
          { label: "Drafts", value: stats.draft },
          { label: "Sent out", value: stats.sent },
          { label: "Expired", value: stats.expired },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border p-4">
            <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent quotations */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent quotations</h2>
          {quotations.length > 5 && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/quotations">View all</Link>
            </Button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed py-10 text-center">
            <p className="text-sm text-muted-foreground">No quotations yet.</p>
            <Button asChild className="mt-3" size="sm">
              <Link href="/dashboard/quotations/new">
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Create one
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-3 rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Number</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">
                      <Link href={`/dashboard/quotations/${q.id}`} className="hover:underline">
                        {q.quoteNumber}
                      </Link>
                    </TableCell>
                    <TableCell>{q.client.name}</TableCell>
                    <TableCell>
                      <StatusBadge status={q.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatMoney(q.total, company.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
