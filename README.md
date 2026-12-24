# Oasis Coffee — Website & Admin Management System

**Project:** Oasis Coffee  
**Developed by:** RohaDev — *"From Timeless Roots to Future Tech"*

---

## 1. Technology Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (Warm Cream / Forest Green / Coffee Brown light & dark themes)
- **Database & ORM:** Prisma ORM with SQLite (`prisma/dev.db`) — PostgreSQL-ready
- **Authentication:** `jose` JWT HttpOnly session cookies + `bcryptjs` password hashing + login rate limiting
- **Image Optimization & Storage:** `sharp` (converts uploads to optimized `.webp` up to 1600px) stored in configurable persistent `UPLOAD_DIR` and served via `/api/uploads/[filename]`
- **Validation:** `zod`

---

## 2. Project Folder Structure

```text
oasis-coffee/
├── prisma/
│   ├── schema.prisma          # Database models (Admin, Category, Product, GalleryImage, HomepageContent, WebsiteSettings)
│   └── seed.ts                # Initial admin + exact Oasis Coffee menu (ETB) + gallery seed
├── public/
│   └── images/
│       ├── oasis-logo.svg     # Oasis Coffee circular logo
│       └── seed/              # Seeded shop photographs
├── src/
│   ├── middleware.ts          # Protects /admin routes at the edge
│   ├── types/site.ts          # Shared TypeScript interfaces
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── auth.ts            # JWT signing/verification & session cookie helpers
│   │   ├── rate-limit.ts      # Login attempt rate limiter
│   │   ├── upload.ts          # sharp image validation, WebP optimization & persistent storage
│   │   └── api-utils.ts       # Shared error & slug helpers
│   ├── components/
│   │   ├── ThemeProvider.tsx  # Light/Dark mode state + localStorage persistence
│   │   ├── HandDrawnAccents.tsx # Botanical coffee branch, bean & RohaDev placeholder SVGs
│   │   ├── public/            # Navbar, HeroSection, MenuSection, GallerySection, AboutSection, Footer, BackToTop, Reveal
│   │   └── admin/             # OverviewTab, MenuTab, CategoriesTab, GalleryTab, HomepageTab, SettingsTab, ImageUploader
│   └── app/
│       ├── layout.tsx         # Fonts (Playfair Display, Fraunces, Plus Jakarta Sans) & SEO metadata
│       ├── globals.css        # Theme CSS variables & animations
│       ├── page.tsx           # Customer-facing website (SSR from DB)
│       ├── admin/
│       │   ├── login/page.tsx # Admin login page
│       │   └── page.tsx       # Admin CMS dashboard
│       └── api/
│           ├── public/site/   # Public read-only API
│           ├── uploads/[filename]/ # Persistent image serving route
│           ├── auth/          # login, logout, me, change-password
│           └── admin/         # Protected CRUD & reorder APIs (overview, categories, products, gallery, homepage, settings, upload)
├── .env.example
├── next.config.ts
├── postcss.config.mjs
└── package.json
```

---

## 3. Database & Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with a strong `JWT_SECRET`, your desired `ADMIN_USERNAME`, and `ADMIN_INITIAL_PASSWORD`.
3. Push the Prisma schema and seed the initial data:
   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

---

## 4. Admin Setup & Access

- **Admin URL:** `/admin` (unauthenticated visitors are redirected to `/admin/login`).
- **Initial Credentials:** Defined in `.env` (`ADMIN_USERNAME` and `ADMIN_INITIAL_PASSWORD`) when `prisma/seed.ts` runs for the first time.
- **Change Password:** Once signed in, go to **Admin → Settings → Change Admin Password** to update your password immediately.
- **Shop Location & RohaDev Logo:** Update the editable address placeholder and upload the RohaDev footer logo in **Admin → Settings**.

---

## 5. Local Development

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000` for the customer website and `http://localhost:3000/admin` for the admin dashboard.

---

## 6. Production Deployment

1. Set environment variables (`DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `NEXT_PUBLIC_SITE_URL`, `NODE_ENV=production`).
2. Mount a persistent volume at `UPLOAD_DIR` (and for SQLite, persist the database directory; or switch `prisma/schema.prisma` `provider` to `postgresql` and provide a PostgreSQL `DATABASE_URL`).
3. Build and start:
   ```bash
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   npm run build
   npm run start
   ```
