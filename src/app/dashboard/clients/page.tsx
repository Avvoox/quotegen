import { requireUser } from "@/lib/session";
import { listClients } from "@/features/clients/actions";
import { ClientFormDialog } from "@/features/clients/client-form-dialog";
import { DeleteClientDialog } from "@/features/clients/delete-client-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function ClientsPage() {
  await requireUser();
  const clients = await listClients();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Clients</h1>
        <ClientFormDialog trigger={<Button>Add client</Button>} />
      </div>

      {clients.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <p className="text-lg font-medium">No clients yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first client to start creating quotations.
          </p>
          <div className="mt-4">
            <ClientFormDialog trigger={<Button>Add client</Button>} />
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.company ?? "—"}</TableCell>
                  <TableCell>{c.email ?? "—"}</TableCell>
                  <TableCell>{c.phone ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <ClientFormDialog
                        client={c}
                        trigger={<Button variant="ghost" size="sm">Edit</Button>}
                      />
                      <DeleteClientDialog clientId={c.id} clientName={c.name} />
                    </div>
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
