# Playground database and sign-in

## Quick login on localhost

Run `node scripts/enable-local-demo.mjs` once and start Next.js with
`npm run dev -- --hostname 127.0.0.1`. At `/login`, select a workspace and choose
**Use demo credentials** or enter the values below.

| Workspace | Email | Password |
| --- | --- | --- |
| Founder | `founder@demo.playground.test` | `PlaygroundDemo!26` |
| Tester | `tester@demo.playground.test` | `PlaygroundDemo!26` |

These accounts only open sample data. The session is restricted to loopback
development with no Supabase credentials configured. The setup script keeps the
signing secret in the ignored `.env.local` file.

## Fresh Supabase project

Use `supabase start` with a Docker-compatible runtime for a local stack, or create
a fresh hosted Supabase project. The checked-in configuration defines the local
ports and auth callback. The CLI applies the migrations in order. In a fresh
hosted project's SQL Editor, apply `0001_init.sql`, `0002_sherlock.sql`, then
`0003_playground.sql`. When a project already uses 0001 and 0002, apply only 0003.

Set these variables in `.env.local` and restart Next.js:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

For a **local Supabase stack** only, set its server-only
`SUPABASE_SERVICE_ROLE_KEY` and run
`node --env-file=.env.local scripts/seed-playground.mjs` to create the same demo
accounts in real Supabase Auth. The seed command refuses non-loopback URLs.

## Model and visibility

- `playground_accounts` holds Founder or Tester roles assigned at signup. Users
  can read their own row.
- `playground_tester_profiles` contains directory-safe fields. A tester can edit
  their own profile. Founders can see profiles after the tester opts in.
  PostgreSQL indexes support directory search.
- `playground_studies` contains a founder's task, intended audience, and status.
  The founder owns the draft. Signed-in testers can see open studies.

The migration adds Playground tables and backfills role records. Imported
tester profiles start unlisted. The original portfolio editor, storage, and
Sherlock tables continue to use their existing contracts.

## Google sign-in

Enable Google in **Supabase Auth → Sign In / Providers**. Add Supabase's provider
callback URI to the Google OAuth web application. Add the app's
`/auth/callback` and callback with `?next=**` to the Supabase redirect allow list
for each app origin. Follow the
[Supabase Google guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

The workspace selection controls where sign-in lands. New Google accounts use
the default Tester role. Email signup can create either role. The legacy
portfolio editor's optional LinkedIn connection uses Supabase manual identity
linking independently of sign-in.
