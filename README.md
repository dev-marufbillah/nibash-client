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

## License

Private project. All rights reserved.
