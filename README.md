# Nibash Estates — Client

Premium real-estate showcase and visit-booking experience for **Nibash Estates**.

Live URL: https://nibash-client.vercel.app

Production deployments run from the `main` branch on Vercel.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style components · Motion · Lenis · React Hook Form + Zod · Recharts · Sonner · Leaflet maps · Better Auth client SDK

## Local setup

Requirements: Node.js 20.9+.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Public values only (see `.env.example`):

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` (optional; free direct uploads, URL fallback when unset)

All secrets live in the server repository's environment.

## Sample content

Taglines, sample contact details and the opening copy are editable demo content. They are controlled by `src/config/brand.ts` today and by Admin Site Content after that phase ships.

## Media credits

Home-page photography: Unsplash contributors (free license) — images.unsplash.com. Property imagery managed by the database/Site Content will keep its credits here. Sample launch copy on the home page is temporary placeholder content until Phase 5 loads published properties from the database.

## Public/auth/admin routes (Phases 2, 5–7)

- `/` — animated home page (Motion + Lenis); Latest Launches and the
  presence map load published properties from the API. On the live site,
  sample projects are never substituted when the API fails.
- `/properties` — searchable/filterable listing (search, category, city, status, sort by reservation amount and min/max amount — all via backend API query parameters in the URL).
- `/properties/[category]` — category listing.
- `/properties/[category]/[id]` — property detail with gallery, facts,
  included-feature cards, manager name, contact actions and a flip-calendar visit booking form.
- `/login`, `/register` — email/password auth plus Google sign-in
  (Better Auth on the server); `/profile` shows the signed-in account.
- `/contact` — contact form saved as a request for the admin inbox.
- `/about` — brand story and how the platform works; `/unauthorized` —
  friendly page for role-restricted access.
- `/dashboard/customer|manager|admin` — role dashboards (bookings, property
  CRUD with in-form features, payments, categories, managers, transactions,
  audit log) sharing one shell with toasts and confirmation dialogs.
- `/admin` — guarded legacy dashboard: overview stats, property CRUD, user
  roles/status, site content editor, requests inbox and notifications.
- Sitemap/robots are generated dynamically (`/sitemap.xml`, `/robots.txt`).

Online payments (Stripe), the AI assistant (Gemini) and email delivery
activate automatically when their server provider keys are configured
(see the server README); until then the UI says so honestly instead of
pretending. Optional photo/video uploads use a free Cloudinary unsigned
preset when the `NEXT_PUBLIC_CLOUDINARY_*` values are set, otherwise the
forms fall back to pasted image URLs.

## License

Private project. All rights reserved.
