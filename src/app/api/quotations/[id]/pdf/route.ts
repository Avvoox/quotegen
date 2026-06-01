import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createElement, type ReactElement, type JSXElementConstructor } from "react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { QuotationPDF } from "@/features/quotations/quotation-pdf";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const [quote, company] = await Promise.all([
    prisma.quotation.findFirst({
      where: { id, userId: user.id },
      include: { lineItems: { orderBy: { position: "asc" } }, client: true },
    }),
    prisma.company.findUnique({ where: { userId: user.id } }),
  ]);

  if (!quote || !company) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Resolve logo to an absolute URL so react-pdf can fetch it.
  let logoAbsoluteUrl: string | null = null;
  if (company.logoUrl) {
    const origin = new URL(req.url).origin;
    logoAbsoluteUrl = company.logoUrl.startsWith("http")
      ? company.logoUrl
      : `${origin}${company.logoUrl}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const element = createElement(QuotationPDF, { quote, company, logoAbsoluteUrl }) as unknown as ReactElement<DocumentProps, JSXElementConstructor<DocumentProps>>;
  const buffer = await renderToBuffer(element);

  const filename = `${quote.quoteNumber.replace(/[^a-z0-9]/gi, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
