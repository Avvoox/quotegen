import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listQuotations } from "@/features/quotations/actions";
import { StatusBadge } from "@/features/quotations/status-badge";
import { formatMoney } from "@/lib/money";
import { getOrCreateCompany } from "@/features/company/actions";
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

export default async function QuotationsPage() {
  await requireUser();
  const [quotations, company] = await Promise.all([
    listQuotations(),
    getOrCreateCompany(),
  ]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Quotations</h1>
        <Button asChild>
          <Link href="/dashboard/quotations/new">
            <Plus className="mr-1.5 h-4 w-4" />
            New quotation
          </Link>
        </Button>
      </div>

      {quotations.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <p className="text-lg font-medium">No quotations yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first quotation to get started.
          </p>
          <Button asChild className="mt-4">
            <Link href="/dashboard/quotations/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New quotation
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issue date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quotations.map((q) => (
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
                  <TableCell>
                    {new Date(q.issueDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(q.total, company.currency)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/dashboard/quotations/${q.id}/edit`}>Edit</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
