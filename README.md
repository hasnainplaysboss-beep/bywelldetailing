# Bywell Detailing

A Next.js booking website concept for Bywell Detailing, styled around the black, electric-blue and silver brand identity.

## Run locally

```bash
npm install
npm run dev
```

## Included
- Mini Valet, Full Valet and Outside Clean service cards with editable prices.
- Booking flow with date, time, customer name, phone, registration and car make.
- Cash-on-the-day messaging; no online checkout.
- Admin view for viewing/cancelling bookings and editing service names, prices and visibility.

## Important before launch
This first version stores data in the browser's local storage. That is useful for previewing the flow, but it is **not a live multi-customer booking system**: bookings are not shared between devices and slot conflicts cannot be guaranteed across customers. The admin password is a demo password (`bywelladmin`) and is not secure. Before taking real bookings, connect a shared database and server-side admin authentication, then enforce slot uniqueness on the server. Do not use this demo password for a public site.
