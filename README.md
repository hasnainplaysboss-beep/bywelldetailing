# Bywell Detailing

Next.js website for Bywell Detailing with public service prices, shared appointment booking, cash-on-the-day payment and a password-protected admin area.

## Included
- Mini Valet, Full Valet and Outside Clean catalogue.
- Customers choose an available date/time and enter name, phone, registration and optional car make.
- PostgreSQL stores bookings and service prices centrally.
- Unique database slot key prevents concurrent double-booking.
- Admin can view customer details, cancel bookings, add/edit/archive services and change prices.
- Admin authentication uses a signed HTTP-only, same-site cookie.
- No online checkout; payment is cash in person.

## Setup required
1. Create a PostgreSQL database (Neon or Supabase are suitable).
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `AUTH_SECRET` (random, at least 32 characters), and `ADMIN_PASSWORD` (unique, at least 14 characters).
3. Run:
   ```bash
   npm install
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   npm run dev
   ```
4. Add those environment variables to your hosting provider before deploying.

## Starter settings — confirm before launch
Seed prices are examples only: Mini Valet £25, Full Valet £55, Outside Clean £20. Change these in Admin to your actual prices. Time slots currently start hourly from 09:00 through 16:00. Confirm business opening days and hours.

## Launch checklist
- Provision PostgreSQL and run migrations/seed.
- Set strong secrets; never commit `.env.local`.
- Add the supplied logo as `public/bywell-logo.png` and use it in the header.
- Confirm prices, durations and opening hours.
- Test booking, slot conflict, cancellation/rebooking and admin login on the deployed domain.
