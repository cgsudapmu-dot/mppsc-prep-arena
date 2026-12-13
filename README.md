# MPPSC Prep Arena 🦉

Gamified, bilingual (EN + HI), AI-powered Progressive Web App for **MPPSC State Service Prelims 2027** (2 May 2027).

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database & Auth**: Supabase (Postgres 15 + RLS + Triggers)
- **AI**: OpenRouter (`google/gemini-flash-1.5`, `anthropic/claude-3.5-haiku`, `perplexity/llama-3.1-sonar-small-128k-online`)
- **Media & OCR**: Cloudinary signed uploads + OpenRouter Vision OCR
- **Rich Text**: BlockNote
- **PWA**: `@serwist/next` + Web Push (`web-push`)

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```

3. **Apply Supabase migrations**
   ```bash
   npm run db:push
   ```

4. **Seed subjects, topics, MCQs, badges, and quests**
   ```bash
   npm run seed
   ```

5. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel
1. Push to GitHub and import into Vercel.
2. Add all environment variables from `.env.example`.
3. Configure Vercel Cron jobs for:
   - `POST /api/cron/daily-quest` (daily 00:00 IST)
   - `POST /api/cron/reset-token-budget` (monthly 1st 00:00 IST)
   - `POST /api/cron/weekly-push` (Sunday 09:00 IST)
   - `POST /api/cron/refresh-leaderboard` (hourly)
