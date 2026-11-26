# Mizan MKC Management System

Church management system for Mizan Meserete Kristos Church: members, ministries,
attendance, events, finance, giving, prayer requests, announcements and reports.

Built with React, TypeScript, Vite and Tailwind CSS. The current screens still use
sample data from `src/data`; connecting the Supabase client does not yet migrate
those screens or save their changes to the database. We will do that module by
module after the Supabase SQL schema and security policies are prepared.

## Requirements

- Node.js 22 LTS (includes npm)
- Git
- A Supabase project (optional for previewing the current demo)

## Run locally

```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your Supabase Project URL and publishable key
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

Open the local URL printed by Vite (normally http://localhost:3000).

## Supabase configuration

Set these variables in `.env.local`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The browser client is initialized in `src/lib/supabase.ts`. A publishable key is
intended for frontend use when database tables are protected by correctly designed
Row Level Security policies. Never use a Supabase secret/service-role key or your
database password in this project.

## Deploy to GitHub Pages

1. Create a GitHub repository named exactly `Mizan-MKC-Management-System`.
2. Upload/push the contents of this project to the repository's `main` branch.
3. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to
   **GitHub Actions**.
4. Open **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your Supabase publishable key
5. Open the **Actions** tab and wait for **Deploy React app to GitHub Pages** to finish.
6. Your site URL will be `https://YOUR-GITHUB-USERNAME.github.io/Mizan-MKC-Management-System/`.

The workflow builds with Node.js 22 and publishes the `dist` folder. GitHub Pages
hosts the React frontend only; it does not run a persistent Node.js/Express server.

## Important current limitation

This is a deployment-ready frontend foundation, not yet a completed live database
integration. `src/app/App.tsx` still initializes application records from `src/data`
and keeps edits in React state. After deployment, we must create and review the
Supabase SQL tables, foreign keys, indexes and Row Level Security policies, then
replace each module's sample-data operations with authenticated Supabase queries.
Do not enter real member, prayer or financial information until those policies
have been tested with the intended user roles.
