# Nibash Estates — Client

Premium real-estate showcase and visit-booking experience for **Nibash Estates**.

Live URL: https://nibash-client.vercel.app

Production deployments run from the `main` branch on Vercel.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style components · Motion · Lenis · React Hook Form + Zod · Recharts · Sonner · Better Auth client SDK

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

All secrets live in the server repository's environment.

## Sample content

Taglines, sample contact details and the opening copy are editable demo content. They are controlled by `src/config/brand.ts` today and by Admin Site Content after that phase ships.

## Media credits

Home-page photography: Unsplash contributors (free license) — images.unsplash.com. Property imagery managed by the database/Site Content will keep its credits here. Sample launch copy on the home page is temporary placeholder content until Phase 5 loads published properties from the database.

## Public/auth/admin routes (Phases 2, 5–7)

- `/` — animated home page (Motion + Lenis); Latest Launches and the
  presence map load published properties from the API. On the live site,
  sample projects are never substituted when the API fails.
- `/properties` — searchable/filterable listing (search, category, city, status).
- `/properties/[category]` — category listing.
- `/properties/[category]/[id]` — property detail with gallery, facts,
  amenities, contact actions and a plan-a-visit form.
- `/login`, `/register` — email/password auth plus Google sign-in
  (Better Auth on the server); `/profile` shows the signed-in account.
- `/contact` — contact form saved as a request for the admin inbox.
- `/admin` — guarded dashboard: overview stats, property CRUD, user
  roles/status, site content editor, requests inbox and notifications.
- Sitemap/robots are generated dynamically (`/sitemap.xml`, `/robots.txt`).

Email delivery, online payments and the AI assistant are not enabled in
the client until their server provider keys are configured; the admin
overview shows each integration's configured status honestly.

## License

Private project. All rights reserved.
