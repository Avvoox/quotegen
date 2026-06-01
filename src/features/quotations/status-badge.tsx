import { cn } from "@/lib/utils";

type Status = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED";

const styles: Record<Status, string> = {
  DRAFT:    "bg-gray-100 text-gray-700",
  SENT:     "bg-blue-100 text-blue-700",
  ACCEPTED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  EXPIRED:  "bg-orange-100 text-orange-700",
};

const labels: Record<Status, string> = {
  DRAFT:    "Draft",
  SENT:     "Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED:  "Expired",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", styles[status])}>
      {labels[status]}
    </span>
  );
}
