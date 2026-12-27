# 🍕 PizzaHub — Pizza Ordering & Delivery Platform (Client)

PizzaHub is a role-based pizza ordering and delivery platform. Customers discover local
pizza shops, browse and search menus, view item details with reviews, save favorites, and
place orders with a delivery date and address. Vendors (restaurants) publish menu items with
ImgBB image uploads, manage incoming orders, and can upgrade to a **Premium** subscription
via Stripe Checkout for unlimited items, a Premium badge, and featured homepage placement.
Admins manage users (including blocking), review and approve/reject menu items, and monitor
platform transactions.

## Live Links

- **Live website:** https://pizzahub-mmhs.vercel.app
- **Live server API:** https://pizzahub-server-c0er.onrender.com
- **Client repository:** https://github.com/mehedy83/PizzaHub-client
- **Server repository:** https://github.com/mehedy83/PizzaHub-server

## Features

- **Public pages:** Home (hero, 6 featured items, 6 pizza categories, Why Choose PizzaHub,
  How It Works, testimonials, Motion animations), Browse Menu with search, category/location
  filters and price sorting, Sign In / Sign Up.
- **Authentication:** Better Auth email/password + Google OAuth, role selection at sign-up
  (Customer / Vendor with business name), password rules (min 6 chars, 1 uppercase, 1
  lowercase), reload-safe private routes, navbar updates immediately with auth state.
- **Item details (`/menu/[id]`, private):** image gallery with thumbnails, vendor info,
  rating stars, reviews + add review, favorite toggle, order form (delivery date, address,
  message). Vendors/admins see a notice that they cannot place customer orders.
- **Vendor dashboard:** overview stats + CSS bar chart, My Menu Items (status pills,
  availability toggle, edit modal, delete confirm), Add Menu Item (required ImgBB file
  upload + preview), Customer Orders (accept/reject pending), Subscription (Free vs
  Premium, Stripe Checkout upgrade, cancel).
- **Customer dashboard:** overview stats + chart, My Orders with status timeline and
  cancel-pending, Favorites.
- **Admin dashboard:** overview stats + chart, Manage Users (search, role filter,
  block/unblock), Manage Menu Items (search/category/status filters, approve/reject/
  inactive/delete), read-only Transactions.
- **Profile settings:** name, image, business name (vendor); role and plan are read-only.
- **Payment pages:** `/payment/success` and `/payment/cancel` with clear messaging that
  Premium activates only after Stripe webhook confirmation.
- **UX:** ShadCN-style reusable UI components, dark/light mode toggle, loading skeletons,
  empty states, custom 404, toast notifications everywhere (no `alert()`), fully responsive,
  blocked-account banner and dashboard notice.

## Tech Stack / npm Packages

- **Next.js** (App Router, JavaScript) + **React**
- **Tailwind CSS v4** with CSS variables and a class/`data-theme` dark-mode strategy
- **ShadCN-style UI primitives** hand-written in `src/components/ui` (button, card, input,
  label, badge, table, dialog, skeleton, select) using **class-variance-authority**,
  **clsx** and **tailwind-merge**
- **motion** (Framer Motion successor) for homepage animations
- **better-auth** client with the `jwtClient` plugin
- **react-hot-toast** for notifications

## Installation

```bash
git clone https://github.com/mehedy83/PizzaHub-client.git
cd PizzaHub-client
npm install
```

Create a `.env.local` file (see `.env.example`) with the variables below. Never commit it.

## Run Locally

Start the PizzaHub server first (default `http://localhost:5000`), then:

```bash
npm run dev
```

Open http://localhost:3000. For a production build:

```bash
npm run build
npm start
```

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Server API base URL. Used by the `next.config` rewrites proxy; locally `http://localhost:5000`. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Better Auth base URL. Locally the server URL; in production auth is proxied through the client origin so session cookies stay first-party. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB API key for vendor menu-item image uploads. |

## Challenge Requirements — How They Were Built

### 1. Advanced search and sorting
The Browse page keeps search/category/location/sort in React state, debounces changes, and
sends them as API query parameters, e.g.
`GET /api/menu?search=pepperoni&category=Meat%20Lovers&location=Dhaka&sort=price-asc`
(`sort=price-asc` / `sort=price-desc`). The server builds the MongoDB filter and sort from
those parameters and returns only approved, available items. The homepage featured section
uses `GET /api/menu?featured=true&limit=6`, and category counts come from
`GET /api/categories`.

### 2. JWT / token verification
Better Auth runs on the server with the JWT plugin. On the client, `src/lib/api.js` obtains
a JWT via `authClient.token()` and sends it as `Authorization: Bearer <token>` on every
private API call. The Express server verifies the token in middleware (rejecting invalid or
expired tokens with 401), then applies role middleware (Admin / Vendor / Customer, 403 for
the wrong role) and ownership checks before any update or delete. In production, `/api/*`
is proxied through the Next.js origin (`next.config.mjs` rewrites) so the Better Auth
session cookie is first-party and is not blocked as a cross-site cookie by browsers like
Brave. Locally, the client talks to `http://localhost:5000` directly.

### 3. Professional appearance
Warm cream background, deep-red/orange gradient hero, bold display headings, equal-height
rounded-2xl cards with uniform images, Premium gold badges, rating stars, status pills, a
dark-brown dashboard sidebar, CSS bar charts, skeleton loaders, and dark/light mode.

## Stripe Test Card

Use Stripe's test card at Checkout: **4242 4242 4242 4242**, any future expiry date, any
CVC and ZIP. Premium activates only after the server receives Stripe's verified webhook
event, which may take a few seconds after returning to the success page.

## Notes

- Admin accounts are never created through public registration; they are assigned securely
  on the server.
- Free vendors can publish up to 3 active menu items; Premium vendors are unlimited.
- Menu item images are uploaded as files to ImgBB; the returned URL is stored on the item.
