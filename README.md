# SAT Proposal — Mr. Abdullah Khaled

A standalone Next.js proposal website for a SAT Mathematics learning platform.

## Stack
- Next.js App Router
- React + TypeScript
- Framer Motion
- Lucide React
- Supabase (public inquiry submission)
- Vercel deployment

## Local setup
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase project URL and publishable key.
5. Run `npm run dev`.

## Supabase
The public contact form inserts enquiries into `public.sat_proposal_inquiries`. Row Level Security allows public inserts only with the default `New` status. Public reads are not allowed. The table and policies are created by the migration recorded in the Supabase project.

## Commercial details
- Starter: EGP 25,000 one-time
- Professional: EGP 35,000 one-time (was EGP 45,000)
- Elite: EGP 55,000 one-time (was EGP 65,000)
- Monthly Care: EGP 10,000/month (was EGP 15,000/month)
- Every 2 months / every 3 months Care: pricing discussed separately

The proposal is focused exclusively on SAT Mathematics. Dashboard visuals are illustrative concept previews, not a claim that a full LMS backend has been implemented.
