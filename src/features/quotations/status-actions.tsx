"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateQuotationStatus } from "./actions";
import { Button } from "@/components/ui/button";
import { Mail, CheckCircle, XCircle, Clock, RotateCcw, Send } from "lucide-react";

type Status = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED";

type Props = {
  quotationId: string;
  status: Status;
  quoteNumber: string;
  clientName: string;
  clientEmail: string | null;
  companyName: string;
  total: string;
};

export function StatusActions({
  quotationId,
  status,
  quoteNumber,
  clientName,
  clientEmail,
  companyName,
  total,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeStatus(next: Status) {
    startTransition(async () => {
      await updateQuotationStatus(quotationId, next);
      router.refresh();
    });
  }

  function openEmailClient() {
    const subject = encodeURIComponent(`Quotation ${quoteNumber} from ${companyName}`);
    const body = encodeURIComponent(
      `Dear ${clientName},\n\nPlease find below our quotation ${quoteNumber}.\n\nTotal: ${total}\n\nPlease review and let us know if you have any questions or would like to proceed.\n\nBest regards,\n${companyName}`
    );
    const to = clientEmail ? encodeURIComponent(clientEmail) : "";
    window.open(`mailto:${to}?subject=${subject}&body=${body}`);
  }

  function sendAndMark() {
    openEmailClient();
    changeStatus("SENT");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "DRAFT" && (
        <>
          <Button onClick={sendAndMark} disabled={isPending}>
            <Mail className="mr-1.5 h-4 w-4" />
            Send to client
          </Button>
          <Button variant="outline" onClick={() => changeStatus("SENT")} disabled={isPending}>
            <Send className="mr-1.5 h-4 w-4" />
            Mark as sent
          </Button>
        </>
      )}

      {status === "SENT" && (
        <>
          <Button onClick={() => changeStatus("ACCEPTED")} disabled={isPending}
            className="bg-green-600 hover:bg-green-700">
            <CheckCircle className="mr-1.5 h-4 w-4" />
            Mark as accepted
          </Button>
          <Button variant="outline" onClick={() => changeStatus("REJECTED")} disabled={isPending}
            className="border-red-200 text-red-600 hover:bg-red-50">
            <XCircle className="mr-1.5 h-4 w-4" />
            Mark as rejected
          </Button>
          <Button variant="outline" onClick={() => changeStatus("EXPIRED")} disabled={isPending}>
            <Clock className="mr-1.5 h-4 w-4" />
            Mark as expired
          </Button>
        </>
      )}

      {(status === "ACCEPTED" || status === "REJECTED" || status === "EXPIRED") && (
        <Button variant="outline" onClick={() => changeStatus("DRAFT")} disabled={isPending}>
          <RotateCcw className="mr-1.5 h-4 w-4" />
          Revert to draft
        </Button>
      )}
    </div>
  );
}
