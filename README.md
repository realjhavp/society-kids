# Society Kids

A mobile-first web app (PWA) for coaches who run paid kids' batches and camps inside gated communities.

- **Coach** signs in with Google, adds their UPI ID, creates a batch or camp and shares one link in the society WhatsApp group.
- **Parents** open the link, register their child (no login) and pay by UPI straight to the coach. They get a private link to check status.
- **Coach** sees the roster with paid / says-paid / unpaid status, confirms payments, takes one-tap attendance and sends WhatsApp reminders with prefilled messages.

Everything runs on free tiers: Supabase (database + auth) and Vercel (hosting). No payment gateway fees: UPI goes directly to the coach, who confirms receipt.

## Stack

Next.js 16 (App Router, Server Actions), TypeScript, Tailwind CSS 4, Supabase (`@supabase/ssr`).

## Set up (about 15 minutes)

1. **Supabase project.** Create a free project at supabase.com. In *SQL Editor*, run `supabase/migrations/0001_init.sql`.
2. **Google sign-in.** In Google Cloud Console create an OAuth client (Web application). Add `https://YOUR-PROJECT.supabase.co/auth/v1/callback` as an authorised redirect URI. In Supabase, go to *Authentication > Sign In / Providers > Google*, enable it and paste the client ID and secret.
3. **Redirect URLs.** In Supabase *Authentication > URL Configuration*, set Site URL to your app URL and add `http://localhost:3000/**` and `https://YOUR-APP.vercel.app/**` to the redirect allow list.
4. **Env vars.** Copy `.env.example` to `.env.local` and fill in the URL and publishable (anon) key from *Project Settings > API*.
5. **Run.** `npm install && npm run dev`, then open http://localhost:3000.
6. **Deploy.** Import the repo on vercel.com and add the same env vars.

## How data access works

- Coaches only see their own programs, enrollments and attendance (Postgres row-level security).
- Parents never sign in. Public pages call four `SECURITY DEFINER` functions: `get_public_program`, `register_child` (enforces seat limits and open/closed), `get_registration` and `claim_payment`, keyed by an unguessable per-registration token.

## Routes

| Route | Who | What |
| --- | --- | --- |
| `/` | anyone | Landing page |
| `/login` | coach | Google sign-in |
| `/coach` | coach | Dashboard of batches and camps |
| `/coach/profile` | coach | Name, WhatsApp number, UPI ID |
| `/coach/programs/new`, `/[id]/edit` | coach | Create or edit a batch or camp |
| `/coach/programs/[id]` | coach | Share link, roster, payments, WhatsApp |
| `/coach/programs/[id]/attendance` | coach | One-tap attendance by date |
| `/p/[slug]` | parent | Public sign-up page |
| `/r/[token]` | parent | Private registration page: pay by UPI, mark as paid |

## Roadmap

- Monthly fee cycles for regular batches (track payment per month)
- Waitlist when a batch is full
- Coach-facing reports (attendance %, monthly collections)
- Native Android and iOS apps (wrap the PWA with Capacitor first)
