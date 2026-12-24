# Bywell Detailing

A Next.js website for Bywell Detailing with public service prices, real online appointment booking, cash-on-the-day payment, and a password-protected admin area.

## Features
- Mini Valet, Full Valet and Outside Clean service catalogue.
- Customers choose an available date/time and submit their name, phone, registration and optional car make.
- PostgreSQL stores bookings and services centrally.
- A unique database slot key prevents two customers booking the same time, including simultaneous requests.
- Admin login uses a signed, HTTP-only, same-site cookie.
- Admin can view customer details, cancel bookings, add/edit/archive services and change prices.
- No online checkout; payment is cash in person.

## Required setup
1. Create a PostgreSQL database (Neon or Supabase are suitable).
2. Copy `.env.example` to `.env.local`; set `DATABASE_URL`, a random `AUTH_SECRET` (at least 32 characters), and a unique `ADMIN_PASSWORD` (at least 14 characters).
3. Run:
   ```bash
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```
4. Set the same environment variables in your hosting provider and deploy.

## Starter prices and opening times
The seed values are examples only: Mini Valet £25, Full Valet £55, Outside Clean £20. Update them to your real prices in Admin before launch. Booking slots are currently hourly starts from 09:00 to 16:00 (last start time); confirm the actual opening days/hours before launch.

## Before accepting live bookings
- Connect a managed PostgreSQL database and run migrations/seed.
- Configure strong secrets; never commit `.env.local`.
- Add the supplied logo as `public/bywell-logo.png` and use it in the header.
- Confirm service prices, durations, opening days and hours.
- Test booking, concurrent slot conflicts, cancellation/rebooking, and admin access on the deployed domain.
