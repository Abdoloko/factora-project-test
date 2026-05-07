# Fatora (فاتورة) - SaaS Invoicing Platform

A clean, fast invoicing and client management platform for freelancers and small businesses in the MENA region. Built with Arabic-first (RTL) interface, WhatsApp-native integration, and VAT-ready calculations.

## 🚀 Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TailwindCSS
- **Backend:** Next.js API Routes, Prisma ORM
- **Database:** PostgreSQL
- **Auth:** NextAuth.js (Credentials Provider)
- **UI Libraries:** Recharts (Dashboard), Sonner (Toasts)
- **Forms & Validation:** React Hook Form, Zod

## ✨ Features

- **Dashboard:** Overview of revenue, invoices status, and client statistics.
- **Client Management:** Add, edit, delete, and view client histories.
- **Invoicing:** Create detailed invoices, auto-calculate VAT and totals.
- **Payments:** Record partial or full payments, auto-update invoice statuses.
- **WhatsApp Integration:** 1-click send invoices via pre-filled WhatsApp messages.
- **Print & PDF:** Clean, professional printable invoices ready for PDF export.
- **Settings:** Manage personal and business information, default currency (SAR/AED/EGP), and VAT ID.

## 🛠️ Local Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   Ensure you have PostgreSQL running locally or use a cloud database string.
   Copy the `.env` file and update your `DATABASE_URL`:
   ```bash
   # .env
   DATABASE_URL="postgresql://user:password@localhost:5432/fatora_db?schema=public"
   ```

3. **Initialize Prisma & Seed Database**
   ```bash
   npx prisma db push
   node prisma/seed.js
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Login Details (from Seed)**
   - Email: `admin@fatora.com`
   - Password: `password123`

## 🎨 Design System

The application uses a custom design system built on top of TailwindCSS, featuring:
- Primary Color: `#6C5CE7` (Purple)
- Font: Cairo (Google Fonts)
- Full RTL Support via CSS & HTML direction
- Soft shadows, glassmorphism elements, and rounded corners for a premium feel.
"# factora-project-test" 
