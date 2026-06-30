# Soko Delivery

A white-label, multi-tenant delivery platform for markets and restaurants in small and rural African communities. Each operator gets their own branded storefront under one shared platform — like a self-hostable Glovo/Uber Eats for local sokos.

## Features

- **Multi-tenant** — every store lives at `/store/:slug` with its own branding, currency, products, and settings.
- **Customer storefront** — browse by category, search, cart, checkout, and live order tracking. No customer login required.
- **Vendor dashboard** — store setup, product/category management, incoming orders with status flow, and settings.
- **Africa-first** — 12 local currencies, mobile-money payment methods (M-Pesa, MTN MoMo, Airtel Money, Orange Money), cash on delivery, and WhatsApp order hand-off.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS
- Firebase: Firestore (data), Auth (vendor login), Hosting

## Getting started

```bash
npm install
cp .env.example .env   # fill in your Firebase web app config
npm run dev
```

## Firebase setup

```bash
cp .firebaserc.example .firebaserc   # set your project id
firebase deploy --only firestore     # deploy security rules + indexes
npm run build && firebase deploy     # build and deploy hosting
```

## Data model (Firestore)

| Collection | Purpose |
|---|---|
| `Platform_Tenants/{id}` | Store registry — branding, slug, owner, currency |
| `Vendor_Accounts/{uid}` | Vendor → tenant mapping and role |
| `Tenants/{id}/Settings/main` | Delivery fee, hours, payment methods |
| `Tenants/{id}/Categories/{id}` | Product categories |
| `Tenants/{id}/Products/{id}` | Products |
| `Tenants/{id}/Orders/{id}` | Customer orders |
| `Admins/{uid}` | Platform admin registry |

## Routes

- `/` — store finder + vendor entry
- `/store/:slug` — customer storefront
- `/store/:slug/order/:orderId` — order tracking
- `/vendor` — vendor login
- `/vendor/dashboard` · `/vendor/products` · `/vendor/settings`
