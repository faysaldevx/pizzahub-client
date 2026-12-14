# PizzaHub 🍕 — Pizza Ordering & Delivery Platform

PizzaHub connects pizza lovers with local pizza vendors. Customers browse an admin-approved menu, choose a delivery date and place orders. Vendors manage their menu, accept or reject orders and can upgrade to a **Premium** subscription (Stripe). Admins moderate users, menu items and transactions.

This is the **Next.js client** (it also hosts authentication with Better Auth).

- **Live site:** `https://<your-client>.vercel.app` _(add after deploying)_
- **Live API:** `https://<your-server>.vercel.app` _(add after deploying)_
- **Client repo:** https://github.com/faysaldevx/pizzahub-client
- **Server repo:** https://github.com/faysaldevx/pizzahub-server

## Key features

**Everyone**
- Animated home page: hero banner, featured items (Premium vendors first), 6 pizza categories, "Why Choose PizzaHub?" and "How it works"
- Browse Menu with debounced search, category, location and price sorting, pagination, skeleton loaders and empty states. Filters are kept in the URL
- Dark / light mode toggle, fully responsive (mobile, tablet, desktop), pizza-themed 404 and error pages

**Authentication (Better Auth)**
- Email + password and Google sign-in, profile image upload (ImgBB)
- Role picker on sign up (Customer / Vendor + business name). **Admins can't sign up publicly**
- Strong password rule (6+ chars, upper + lower case) checked in the form **and** in a Better Auth hook
- Blocked users can't sign in and are signed out automatically
- The navbar updates instantly after sign in / sign out

**Customer**
- Item details with image gallery, order dialog (date picker with no past dates, address, message)
- Overview with stat cards + charts, My Orders with cancel (pending only), order details with a **status timeline**
- Favorites (bonus feature)

**Vendor**
- Overview with stats + charts, add / edit / delete menu items with multiple images, availability switch
- Customer orders with Accept / Reject (only once, only while pending)
- Subscription page: Free vs Premium ($30 / month), **Stripe Checkout**, cancel at period end, and a **Check payment** button if a paid plan still shows Free

**Admin**
- Overview with platform stats, revenue chart and breakdowns
- Manage users (search, role filter, details, block/unblock)
- Manage menu items (approve / reject / inactive / delete)
- Transactions (read-only)

## Tech stack

| Package | Use |
| --- | --- |
| `next` 16 (App Router, Turbopack) | Framework. `src/proxy.js` protects private routes |
| `react` 19 | UI |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | Auth with MongoDB, JWT plugin + JWKS for the Express API |
| `tailwindcss` v4 + ShadCN UI (`radix-ui`) | Styling and accessible components |
| `motion` | Framer Motion animations |
| `recharts` | Dashboard charts |
| `next-themes` | Dark / light mode |
| `react-hot-toast` | Every success / error message (no `alert()`) |
| `lucide-react`, `react-icons` | Icons (new X logo from `react-icons/fa6`) |
| `date-fns`, `react-day-picker` | Dates and the date picker |

## Folder structure

```
src/
├─ proxy.js                         # route protection (Next 16 "proxy", formerly middleware)
├─ app/
│  ├─ (main)/                       # public layout: navbar + footer
│  │  ├─ page.jsx                   # home
│  │  ├─ menu/ , menu/[id]/          # browse menu, item details (private)
│  │  ├─ signin/ , signup/
│  │  ├─ profile/                   # private
│  │  └─ payment/success , cancel   # private
│  ├─ (dashboard)/                  # dashboard layout with role-based sidebar
│  │  └─ dashboard/{vendor,customer,admin}/...
│  ├─ api/auth/[...all]/route.js    # Better Auth handler (+ /api/auth/jwks)
│  ├─ api/upload/route.js           # server-side ImgBB upload (API key stays secret)
│  ├─ components/                   # MenuItemCard, SectionHeading, StatCard, StatusBadge, ...
│  └─ lib/                          # auth.js, auth-client.js, getTokenFromClient.js,
│                                   # getTokenFromServer.js, server.js, useFetch.js, ...
└─ components/ui/                   # ShadCN components
```

## Environment variables

Copy `.env.example` to `.env.local`:

```
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
MONGODB_URI=
DB_NAME=pizzahub
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IMGBB_API_KEY=
```

`MONGODB_URI` and `DB_NAME` must be **the same** values the server uses.

## Run locally

```bash
npm install
cp .env.example .env.local     # fill in the values
npm run dev                    # http://localhost:3000
```

Run the server (`pizzahub-server`) on port 8000 at the same time.

## Admin account

Public sign up only allows **Customer** or **Vendor**. To create an admin:

1. Sign up normally on the website.
2. In the server project run: `npm run make-admin -- that@email.com`
3. Sign in again → you land on `/dashboard/admin`.

## Google sign-up as a Vendor

On the Sign Up page, choose **Vendor** (and type your business name) **before** clicking "Sign up with Google". The chosen role is sent through the OAuth state (`additionalData`) and applied when the account is created. Without that choice, Google accounts are created as **Customers**. Existing accounts keep their role.

## Stripe test payment

Vendor → Subscription → **Upgrade to Premium** → Stripe Checkout. Use the test card **4242 4242 4242 4242**, any future date, any CVC.

Premium is activated **only by the server after Stripe confirms the payment**, never by the browser:
- the verified Stripe **webhook** (`checkout.session.completed`), or
- the success page, which asks the server to look the session up in Stripe (`GET /payment/session/:id`). This covers a late or missing webhook.

Both paths use the same idempotent code, so one payment is never recorded twice. If a paid vendor still shows Free, **Subscription → Check payment** re-checks their Stripe payments.

## Challenge implementation notes

### Advanced search + sort

The Browse Menu page keeps every filter in the URL (`/menu?search=pizza&category=Meat%20Lovers&location=Gulshan&sort=price_asc&page=2`) and calls the server:

| Query param | Values |
| --- | --- |
| `search` | text (case-insensitive, on item name; debounced 400 ms) |
| `category` | one of the 6 categories |
| `location` | one of the locations from `GET /locations` |
| `sort` | `newest` (Premium first), `price_asc`, `price_desc` |
| `page`, `limit` | pagination (9 per page) |

### JWT verification flow

1. Better Auth (this app) signs a short-lived JWT (`jwt()` plugin, payload `{ id, email, role }`) and publishes public keys at `/api/auth/jwks`.
2. `getTokenFromClient()` (`authClient.token()`) / `getTokenFromServer()` (`auth.api.getToken`) get the token, and `apiRequest()` sends `Authorization: Bearer <token>`.
3. Express: `verifyToken` → verify with the JWKS (401 if invalid/expired) → load the user from MongoDB (401 if missing) → blocked check (403) → role middleware (403) → ownership check → handler.

### Route protection

`src/proxy.js` runs on the server for `/dashboard/*`, `/menu/:id`, `/profile` and `/payment/*`:
- no session → `/signin?callbackUrl=<page>` (after login you return to that page)
- wrong dashboard for your role → your own dashboard
- because the check happens on the server, **reloading a private page keeps you there**

Every role check is repeated on the Express server. Hiding links is never the only protection.

## Other notes

- **Images:** item photos are uploaded to ImgBB through `/api/upload` (the API key stays on the server). If a photo can't load, `SafeImage` shows a 🍕 placeholder instead of broken alt text.
- **Add Menu Item** clears the form after a successful submit.
- Missing required env variables stop the app with a clear error instead of silently using `localhost`.

## Deploy on Vercel

1. Import the repo in Vercel and add all env variables. `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` = the live client URL, `NEXT_PUBLIC_SERVER_URL` = the live server URL (no trailing slashes).
2. Google Cloud Console → OAuth client → Authorized redirect URIs: `https://<client-domain>/api/auth/callback/google` and `http://localhost:3000/api/auth/callback/google`.
