# ANIWÉAR — Full-Stack Editorial E-Commerce Platform

> A minimalist, motion-driven streetwear storefront and full-stack commerce engine combining **Next.js 16 (App Router)**, **GSAP + Lenis**, **TanStack Query**, and **Zustand** on the frontend with a **Node.js / Express**, **PostgreSQL (Prisma)**, and **Dual-Token JWT** backend.

---

## Why This Project Stands Out

- **First-Party Cookie Auth Proxy**: Next.js `rewrites()` proxy `/auth/*`, `/getme`, and `/api/*` through the same origin so HTTP-only refresh cookies stay first-party in production without sacrificing a decoupled backend deployment.
- **Single-Flight Token Refresh**: Parallel `401 Unauthorized` responses share a single in-flight `/auth/refresh` promise on the client (`lib/api.ts`), pairing seamlessly with atomic refresh token rotation and reuse detection on the backend.
- **Zero-Risk Public Demo Admin (`/demo-admin`)**: Visitors and recruiters can test full product CRUD, multipart image uploads, and order status workflows inside a session-isolated sandbox—backed by ephemeral Cloudinary uploads with a **10-minute TTL auto-cleanup** (`demo-api/media`) and automatic local fallback.
- **Editorial Choreography Without Sacrificing UX**: Custom curtain page transitions, `SplitText` reveals, and scroll-synchronized `Lenis` + `GSAP ScrollTrigger` animations that respect `prefers-reduced-motion` and keep navigation crisp.
- **Guest-First Commerce**: Guest shopping bag, guest wishlist (automatically synced to the user's account upon login), and live guest order lookup via `/track-order`.

---

## Architecture Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Browser (Next.js 16 App Router · React 19 · Tailwind v4 · GSAP · Lenis) │
│   ├── TanStack Query v5 (Server state, caching, optimistic updates)     │
│   └── Zustand v5 (Cart, Auth memory token, Filters, Guest orders/wish)  │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Same-Origin Requests (/auth, /getme, /api)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Next.js Server Layer (next.config.ts Rewrites + /demo-api/media*)       │
│   ├── Transparent proxy to Backend API (keeps HTTP-only cookies 1st-party)
│   └── Ephemeral Demo Admin media upload & TTL cleanup routes            │
└───────────────┬───────────────────────────────────────┬─────────────────┘
                │                                       │
                ▼                                       ▼
┌───────────────────────────────┐       ┌─────────────────────────────────┐
│ Express REST API (Vercel/Node)│       │ Cloudinary                      │
│   ├── Dual-Token JWT + OAuth  │──────▶│   ├── Production product media  │
│   ├── Prisma ORM (PostgreSQL) │       │   └── Demo sandbox temp assets  │
│   └── Conditional Cron Jobs   │       └─────────────────────────────────┘
└───────────────────────────────┘
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | Next.js 16 (`App Router`, Turbopack), React 19, TypeScript 5 |
| **Styling & Typography** | Tailwind CSS v4 (`@tailwindcss/turbopack`), Google Fonts (`Syne`, `Cabin`, `Geist`, `Geist Mono`) |
| **Motion & Scroll** | GSAP 3 (`ScrollTrigger`, `SplitText`, `CustomEase`), `@gsap/react`, Lenis Smooth Scroll |
| **State & Data Fetching** | TanStack React Query v5, Zustand v5 (persisted guest state + URL-synced filters) |
| **Backend & Database** | Node.js, Express, PostgreSQL, Prisma ORM |
| **Auth & Security** | Dual-Token JWT, SHA-256 hashed `RefreshSession` rotation, Passport.js (Google OAuth 2.0), bcrypt |
| **Media & Communications** | Cloudinary, EmailJS (`@emailjs/browser`) |

---

## Frontend Features

### 1. Editorial Storefront & Motion System
- **Curated Landing Experience (`/`)**: Full-bleed Hero showcase, New Arrivals video/editorial grid, scroll-scrubbed `BrandManifesto`, `FeaturedSection`, `CategoryDirectory`, and `FaqSection` accordion.
- **Custom Page Transitions & Preloader**: Split-curtain route transitions (`TransitionProvider` + `TransitionLink`) and a one-time session preloader (`PreLoader`) with `document.fonts.ready` synchronization.
- **Smooth Scroll & Smart Back-to-Top**: Lenis smooth scrolling tied to the GSAP ticker (`SmoothScroll`), plus a floating `FloatingBackToTop` button that appears after scrolling and hides automatically via `IntersectionObserver` when the footer enters the viewport.
- **Interactive Micro-Details**: Global `Cmd/Ctrl + K` search overlay (`NavSearchOverlay`), animated underline links (`HoverLink`), and an ambient `RoamingCat` companion.

### 2. Catalog, Search & URL-Synced Filtering (`/shop`)
- **Multi-Dimensional Filtering**: Filter by category (`JACKET`, `TSHIRT`, `SHIRT`, `PANTS`, `DRESS`, `JERSEY`, `SHOES`), garment-specific size groups (`CLOTHING`, `PANTS`, `SHOES`), highlights (`new arrivals`, `featured`, `on sale`), and debounced search.
- **Bidirectional URL & Session Sync**: Filters stay synchronized with URL query parameters (e.g. `/shop?category=SHOES`, `/shop?new=true`, `/shop?featured=true`, `/shop?sale=true`) and `sessionStorage` (`useShopFilterStore`), allowing deep-linking from the footer and seamless browser back/forward navigation.
- **Balanced Category Interleaving**: `useMixedProducts` interleaves products round-robin across categories when browsing the default featured view.

### 3. Product Detail & Merchandising (`/shop/[slug]`)
- **Variant-Aware Product View**: Interactive gallery (`ProductGallery`), size & color variant selection with live stock validation and discount badge calculation (`PERCENTAGE` / `FIXED` via `getVariantPricing`), and add-to-bag controls.
- **Complete the Look & Related Pieces**: `useCompleteTheLook` recommends complementary garments from matching categories round-robin, alongside category-related products.
- **Customer Reviews**: Product rating summaries and customer review submission/listing (`ProductReviews`).

### 4. Cart, Guest/Account Checkout & Order Tracking
- **Slide-Over Bag (`CartDrawer`)**: Persistent Zustand cart (`useCartStore`) with stock-capped quantity adjustments, item removal, compare-at pricing, and subtotal calculation.
- **Unified Checkout (`/checkout`)**: Works for both signed-in users and guests, with inline client validation, server-side field error mapping (`ApiError`), and instant post-checkout order confirmation.
- **Order History & Guest Tracking (`/orders`, `/orders/[id]`, `/track-order`)**: Authenticated users get full order history; guests have persisted local order receipts (`useGuestOrderStore`) and live lookup via `/track-order`.

### 5. Optimistic Wishlist & Account Sync (`/wishlist`)
- Works immediately for guests in `localStorage` (`useWishlistStore`) and automatically migrates guest wishlist items to the database upon sign-in (`useSyncGuestWishlist`).
- Authenticated actions use TanStack Query optimistic updates (`useWishlist`) with automatic rollback on failure.

### 6. Authentication & First-Party Token Refresh (`/login`, `/register`)
- Supports email/username + password authentication and one-click Google OAuth 2.0 (`GoogleAuthButton`).
- Keeps JWT access tokens in memory (`useAuthStore`) and automatically deduplicates concurrent `401` refresh calls into a single `POST /auth/refresh` request before retrying failed requests.

### 7. Role-Gated Admin & Interactive Demo Sandbox (`/admin`, `/demo-admin`)
- **Production Admin (`/admin`)**: Protected by role verification (`ADMIN` check via `/getme` with a clean `403` fallback). Supports product creation/editing/deletion with multipart `FormData` image uploads and order status updates.
- **Public Demo Admin (`/demo-admin`)**: Open sandbox backed by `useDemoAdminStore` so reviewers can create, edit, and delete products and mutate dummy order statuses without touching production data. Uploaded preview images use `/demo-api/media` with a **10-minute Cloudinary TTL** and an automatic local fallback if Cloudinary env vars are not set.

### 8. Minimal Editorial Content & Client-Care Pages
All footer routes are implemented with a consistent minimalist editorial design (`components/editorial/`):
- **Brand & Lookbook**: `/about`, `/lookbook` (filterable studio photography frames), `/size-guide` (interactive `cm` / `in` flat garment measurement tables across categories), `/contact` (EmailJS contact form + one-click email copy).
- **Client Care & Legal**: `/shipping`, `/returns`, `/privacy`, `/terms`, plus a custom editorial `/not-found` directory.

---

## Backend Features

### 1. Authentication & Session Security
- **Dual-Token JWT Architecture**: Short-lived access tokens paired with 7-day HTTP-only refresh tokens scoped strictly to `/auth`.
- **Atomic Refresh Token Rotation**: Every refresh revokes the previous session and issues a new token inside a single `prisma.$transaction`.
- **Token Reuse Detection**: Automatically revokes all active sessions for a user if a previously rotated or revoked refresh token is reused.
- **Hashed Session Storage**: Stores SHA-256 hashed refresh tokens with unique `jti` identifiers, client IP addresses, and `User-Agent` metadata in PostgreSQL (`RefreshSession`).
- **Google OAuth 2.0 (Passport.js)**: One-click sign-in and account creation alongside traditional email/username + `bcrypt` password authentication.
- **Session Verification & Logout**: Protected `/getme` endpoint for restoring authenticated user state and `/auth/logout` with server-side token revocation.
- **Environment-Aware Cookie & CORS Security**: Automatically adapts `secure` and `sameSite` flags between local development and Vercel production, with `trust proxy` enabled and explicit origin whitelisting.

### 2. E-Commerce REST APIs
- **Products (`/api/products`)**: Catalog listing with query filtering (`limit`, `sort`, `featured`, `category`, `size`, `search`, `isNewArrival`, `isHotSale`), slug-based product details, multi-variant support (color, size, stock, pricing), and cached `minPrice` / `maxPrice` fields.
- **Orders (`/api/orders`)**: Guest and authenticated order creation, user order history, admin order listing (`/api/orders/all`), and status updates (`/api/orders/:id/status`).
- **Wishlist (`/api/wishlist`)**: Persistent user wishlist management.
- **Reviews (`/api/reviews`)**: Customer product review endpoints.
- **Announcements (`/api/announcements`)**: Storefront banner and announcement management.

### 3. Infrastructure & Architecture
- **Database & ORM**: PostgreSQL powered by Prisma ORM with structured relational models and unique constraint error handling (`P2002`).
- **Media Storage**: Cloudinary integration for product and asset hosting.
- **Serverless & Local Hybrid Setup**: Configured for zero-config Vercel serverless deployment while conditionally running background cron jobs (`config/cron.js`) in persistent environments.
- **Error Handling**: Centralized `404` route handling and global Express error middleware.

---

## Route Map (Frontend)

| Route | Purpose |
| :--- | :--- |
| `/` | Editorial landing page (Hero, New Arrivals, Manifesto, Featured, Categories, FAQ) |
| `/shop` | Filterable product catalog with URL + session filter persistence |
| `/shop/[slug]` | Product detail page with variants, gallery, reviews, and outfit recommendations |
| `/checkout` | Unified guest & authenticated checkout flow |
| `/orders`, `/orders/[id]` | User order history and individual order receipts |
| `/track-order` | Live guest order lookup and status tracking |
| `/wishlist` | Guest & synced account wishlist |
| `/login`, `/register` | Email/password & Google OAuth authentication |
| `/admin/*` | Role-gated Admin Portal (Products & Orders CRUD) |
| `/demo-admin/*` | Public session-isolated Admin Sandbox with TTL demo uploads |
| `/about`, `/lookbook`, `/size-guide`, `/contact` | Brand story, visual archive, interactive `cm`/`in` sizing, and EmailJS studio desk |
| `/shipping`, `/returns`, `/privacy`, `/terms` | Client care and legal policy pages |

---

## Project Structure (Frontend)

```text
├── app/
│   ├── (auth)/               # Login & Register routes + shared auth UI
│   ├── about/                # Editorial brand story
│   ├── admin/                # Protected admin portal (products, orders)
│   ├── checkout/             # Guest & account checkout flow
│   ├── contact/              # Studio contact page (EmailJS)
│   ├── demo-admin/           # Public session-sandboxed admin portal
│   ├── demo-api/media/       # Ephemeral Cloudinary upload & TTL cleanup API routes
│   ├── lookbook/             # Filterable editorial photography study
│   ├── orders/               # Order list & detail views
│   ├── privacy/, returns/, shipping/, terms/  # Minimal policy routes
│   ├── shop/                 # Catalog listing & [slug] product detail pages
│   ├── size-guide/           # Interactive cm/in garment measurement tables
│   ├── track-order/          # Guest order tracker
│   └── wishlist/             # Saved pieces page
├── components/
│   ├── admin/                # Shared admin shell, product & order management views
│   ├── cart/                 # Slide-over CartDrawer
│   ├── categories/           # Interactive category directory
│   ├── editorial/            # Shared minimal editorial intro/record/closing primitives
│   ├── faq/                  # Animated FAQ accordion
│   ├── featured/             # Featured product grid
│   ├── footer/               # Footer, filter links & FloatingBackToTop
│   ├── hero/                 # Hero showcase & preview box
│   ├── manifesto/            # Scroll-scrubbed manifesto section
│   ├── new-arrivals/         # Editorial arrivals grid & video feature
│   ├── orders/               # Order display & guest order tracker
│   ├── product/              # ProductCard, gallery, and info modules
│   └── shared/               # Navbar, search overlay, TransitionLink, HoverLink, etc.
├── hooks/                    # TanStack Query hooks (products, orders, wishlist, reviews, auth, admin)
├── lib/                      # apiFetch + token refresh lock, query keys, Cloudinary demo helper, formatters
├── providers/                # AuthProvider, QueryProvider, SmoothScroll (Lenis), TransitionProvider
├── services/                 # Typed REST service modules
├── stores/                   # Zustand stores (auth, cart, wishlist, shop filters, guest orders, demo admin)
└── types/                    # TypeScript domain definitions
```

---

## Getting Started (Frontend)

### Prerequisites
- **Node.js** `>= 20.9`
- **npm** (or `pnpm` / `yarn` / `bun`)
- Running instance of the AniWear Express backend (or use the configured default backend URL in `next.config.ts`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Backend API origin (proxied via next.config.ts rewrites)
API_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000

# Optional: EmailJS for the /contact form
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=

# Optional: Ephemeral Cloudinary uploads for /demo-admin (falls back to local previews if omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the production server |
| `npm run lint` | Runs ESLint across the codebase |
