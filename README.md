# QuoteGen

A clean, self-hosted web app for freelancers and small businesses to create, manage, and export professional quotations as PDF — without relying on bloated invoicing platforms.

---

## Problem Statement

Freelancers and small service businesses need to send quotations to clients quickly and professionally. Most existing tools are either part of heavy accounting suites that are overkill for early-stage businesses, or generic templates that need manual formatting every time. There is no simple, focused tool that lets you create a quotation in under a minute, track its status, and export a clean PDF — without a monthly subscription or unnecessary complexity.

QuoteGen solves this by providing a minimal, purpose-built quotation tool: you set up your company once, add your clients, and create quotations instantly with automatic numbering, tax/discount calculations, and one-click PDF export.

---

## Who Is It For

- **Freelancers** (designers, developers, writers, consultants) who send quotations regularly and want a professional output without overhead
- **Small agencies or studios** that need to manage multiple clients and track quote statuses
- **Early-stage businesses** that are not yet ready for a full accounting platform but need something more reliable than a Word document

---

## Features

- **Authentication** — Secure sign-up and sign-in with hashed passwords; each user's data is fully isolated
- **Company profile** — Set your company name, address, logo, currency, and default tax rate once; it appears on every quotation
- **Client management** — Add, edit, and delete clients with contact details (email, phone, address)
- **Quotation builder** — Create quotations with multiple line items, tax rate, flat or percentage discount, notes, and payment terms; totals calculated automatically
- **Quote numbering** — Sequential, collision-safe quote numbers generated per account (Q-2026-0001, Q-2026-0002, …)
- **Status tracking** — Move quotations through Draft → Sent → Accepted / Rejected / Expired
- **PDF export** — Download a print-ready PDF with your logo, client details, itemised table, and totals
- **Edit & delete** — Fully editable quotations; safe deletion with confirmation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL via Prisma ORM |
| Auth | NextAuth v4 (JWT + Credentials) |
| Forms | react-hook-form + Zod |
| UI | shadcn/ui + Tailwind CSS |
| PDF | @react-pdf/renderer |

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted — e.g. Supabase, Neon, Railway)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/quotegen.git
cd quotegen
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/quotation_db?schema=public"
DIRECT_URL="postgresql://user:password@localhost:5432/quotation_db?schema=public"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

> `NEXTAUTH_SECRET` can be generated with `openssl rand -base64 32` in your terminal.

### 4. Run database migrations

```bash
npx prisma migrate dev
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How It Works

1. **Sign up** and create your account
2. **Set up your company** — name, logo, currency, and default tax rate (under Settings)
3. **Add clients** — go to the Clients page and add the people or companies you work with
4. **Create a quotation** — pick a client, add line items with quantities and prices, set tax and discount, and hit Create
5. **Track status** — mark quotations as Sent, Accepted, or Rejected as they progress
6. **Export PDF** — download a clean, branded PDF to send to your client

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── (auth)/             # Login and signup pages
│   ├── api/                # NextAuth and PDF generation endpoints
│   └── dashboard/          # Protected dashboard pages
├── features/               # Feature modules (auth, clients, company, quotations)
├── lib/                    # Shared utilities (auth config, Prisma client, money math)
└── components/             # Reusable UI components (shadcn/ui)
prisma/
├── schema.prisma           # Database schema
└── migrations/             # Migration history
```

---

## Database Schema Overview

- **User** — account with hashed password
- **Company** — one-to-one with User; stores branding and currency settings
- **Client** — belongs to a User; stores contact information
- **Quotation** — belongs to a User and a Client; stores all financials (amounts in integer cents to avoid floating point errors; percentages in basis points)
- **LineItem** — belongs to a Quotation; ordered list of services/products

---

## License

MIT
