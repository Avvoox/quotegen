import {
  Document,
  Page,
  Text,
  View,
  Image,
  Svg,
  Path,
  StyleSheet,
} from "@react-pdf/renderer";

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: "#111", padding: 48, backgroundColor: "#fff" },
  row: { flexDirection: "row" },
  col: { flexDirection: "column" },

  // Header
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 },
  logo: { width: 56, height: 56, borderRadius: 28, objectFit: "cover" },
  logoPlaceholder: { width: 56, height: 56 },
  companyName: { fontSize: 14, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  companyAddress: { color: "#666", lineHeight: 1.5 },
  quoteIconRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 5 },
  quoteAppName: { fontSize: 8, color: "#888", fontFamily: "Helvetica-Bold", letterSpacing: 0.5 },

  // Section divider
  divider: { borderBottomWidth: 1, borderBottomColor: "#e5e5e5", marginVertical: 20 },

  // Parties
  parties: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  partyLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.8, color: "#888", marginBottom: 5 },
  partyName: { fontFamily: "Helvetica-Bold", marginBottom: 2 },
  partyDetail: { color: "#555", lineHeight: 1.5 },

  // Dates
  dates: { flexDirection: "row", gap: 32, marginBottom: 24 },
  dateLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.8, color: "#888", marginBottom: 3 },
  dateValue: { fontFamily: "Helvetica-Bold" },

  // Table
  tableHeader: { flexDirection: "row", backgroundColor: "#f5f5f5", paddingVertical: 7, paddingHorizontal: 10, borderRadius: 4, marginBottom: 2 },
  tableRow: { flexDirection: "row", paddingVertical: 7, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  colDesc: { flex: 1 },
  colNum: { width: 50, textAlign: "right" },
  colTotal: { width: 70, textAlign: "right" },
  thText: { fontSize: 7, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.6, color: "#888" },

  // Totals
  totalsWrap: { flexDirection: "row", justifyContent: "flex-end", marginTop: 12 },
  totalsBox: { width: 200 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalLabel: { color: "#555" },
  totalValue: {},
  grandRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderTopWidth: 1, borderTopColor: "#e5e5e5", marginTop: 4 },
  grandLabel: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  grandValue: { fontFamily: "Helvetica-Bold", fontSize: 10 },

  // Notes / terms
  notesGrid: { flexDirection: "row", gap: 24, marginTop: 28 },
  notesBlock: { flex: 1 },
  notesLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 0.8, color: "#888", marginBottom: 5 },
  notesText: { color: "#444", lineHeight: 1.6 },

  // Footer
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, textAlign: "center", fontSize: 8, color: "#aaa" },
});

function fmt(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

function fmtDate(d: Date | string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

type Company = {
  name: string;
  address?: string | null;
  website?: string | null;
  currency: string;
  logoUrl?: string | null;
};

type Client = {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
};

type LineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

type Quote = {
  quoteNumber: string;
  issueDate: Date | string;
  expiryDate?: Date | string | null;
  subtotal: number;
  discount: number;
  taxAmount: number;
  total: number;
  notes?: string | null;
  terms?: string | null;
  website?: string | null;
  lineItems: LineItem[];
  client: Client;
};

type Props = {
  quote: Quote;
  company: Company;
  logoAbsoluteUrl?: string | null;
};

export function QuotationPDF({ quote, company, logoAbsoluteUrl }: Props) {
  const cur = company.currency;

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* Header */}
        <View style={s.header}>
          <View>
            {logoAbsoluteUrl ? (
              <Image src={logoAbsoluteUrl} style={s.logo} />
            ) : (
              <View style={s.logoPlaceholder} />
            )}
            <Text style={[s.companyName, { marginTop: logoAbsoluteUrl ? 10 : 0 }]}>{company.name}</Text>
            {company.address && (
              <Text style={s.companyAddress}>{company.address}</Text>
            )}
          </View>
          <View style={s.quoteIconRow}>
            <Svg width={10} height={10} viewBox="0 0 24 24">
              <Path
                d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"
                stroke="#888"
                strokeWidth={2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path d="M14 2v4a2 2 0 0 0 2 2h4" stroke="#888" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M10 9H8" stroke="#888" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M16 13H8" stroke="#888" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M16 17H8" stroke="#888" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={s.quoteAppName}>QuoteGen</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* Client + Dates */}
        <View style={s.parties}>
          <View>
            <Text style={s.partyLabel}>Bill to</Text>
            <Text style={s.partyName}>{quote.client.name}</Text>
            {quote.client.email && <Text style={s.partyDetail}>{quote.client.email}</Text>}
            {quote.client.phone && <Text style={s.partyDetail}>{quote.client.phone}</Text>}
            {quote.client.address && <Text style={s.partyDetail}>{quote.client.address}</Text>}
          </View>
          <View>
            <View>
              <Text style={s.dateLabel}>Issue date</Text>
              <Text style={s.dateValue}>{fmtDate(quote.issueDate)}</Text>
            </View>
          </View>
        </View>

        {/* Line items */}
        <View style={s.tableHeader}>
          <Text style={[s.thText, s.colDesc]}>Description</Text>
          <Text style={[s.thText, s.colNum]}>Qty</Text>
          <Text style={[s.thText, s.colNum]}>Unit price</Text>
          <Text style={[s.thText, s.colTotal]}>Total</Text>
        </View>
        {quote.lineItems.map((li, i) => (
          <View key={i} style={s.tableRow}>
            <Text style={s.colDesc}>{li.description}</Text>
            <Text style={s.colNum}>{li.quantity}</Text>
            <Text style={s.colNum}>{fmt(li.unitPrice, cur)}</Text>
            <Text style={s.colTotal}>{fmt(li.lineTotal, cur)}</Text>
          </View>
        ))}

        {/* Totals */}
        <View style={s.totalsWrap}>
          <View style={s.totalsBox}>
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Subtotal</Text>
              <Text style={s.totalValue}>{fmt(quote.subtotal, cur)}</Text>
            </View>
            {quote.discount > 0 && (
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Discount</Text>
                <Text style={s.totalValue}>− {fmt(quote.discount, cur)}</Text>
              </View>
            )}
            {quote.taxAmount > 0 && (
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Tax</Text>
                <Text style={s.totalValue}>{fmt(quote.taxAmount, cur)}</Text>
              </View>
            )}
            <View style={s.grandRow}>
              <Text style={s.grandLabel}>Total</Text>
              <Text style={s.grandValue}>{fmt(quote.total, cur)}</Text>
            </View>
          </View>
        </View>

        {/* Notes & Terms */}
        {(quote.notes || quote.terms) && (
          <View style={s.notesGrid}>
            {quote.notes && (
              <View style={s.notesBlock}>
                <Text style={s.notesLabel}>Notes</Text>
                <Text style={s.notesText}>{quote.notes}</Text>
              </View>
            )}
            {quote.terms && (
              <View style={s.notesBlock}>
                <Text style={s.notesLabel}>Terms</Text>
                <Text style={s.notesText}>{quote.terms}</Text>
              </View>
            )}
          </View>
        )}

        <Text style={s.footer}>
          {company.name} · {quote.quoteNumber}
        </Text>
      </Page>
    </Document>
  );
}
