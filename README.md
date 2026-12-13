# MPPSC Prep Arena 🦉

Gamified, bilingual (EN + HI), AI-powered Progressive Web App for **MPPSC State Service Prelims 2027** (2 May 2027).

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- **Database & Auth**: Supabase (Postgres 15 + RLS + Triggers)
- **AI**: OpenRouter (`google/gemini-flash-1.5`, `anthropic/claude-3.5-haiku`, `perplexity/llama-3.1-sonar-small-128k-online`)
- **Media & OCR**: Cloudinary signed uploads + OpenRouter Vision OCR
- **Rich Text**: BlockNote
- **PWA**: `@serwist/next` + Web Push (`web-push`)

---

## 1. How to Get & Add All API Keys (`.env.local`)

Copy `.env.example` to `.env.local` (already created in `mppsc-prep-arena/.env.local`) and fill in each section below:

### A. Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
1. Go to [supabase.com](https://supabase.com) → **New Project** (choose **South Asia / Mumbai** region for lowest latency).
2. Wait ~2 minutes for provisioning, then go to **Project Settings → API** (or **Connect**).
3. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret — server/seed only!)
4. *(Optional Google Login)*: In Supabase → **Authentication → Providers → Google**, enable Google and paste your Google OAuth Client ID & Secret.

### B. OpenRouter (`OPENROUTER_API_KEY`)
1. Go to [openrouter.ai](https://openrouter.ai) → Sign in → **Keys** → **Create Key**.
2. Add \$5–\$10 credit under **Credits** (pay-as-you-go).
3. Paste `sk-or-v1-...` into `OPENROUTER_API_KEY`.

### C. Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)
1. Go to [cloudinary.com](https://cloudinary.com) → Sign up (Free tier: 25 GB).
2. From the **Dashboard**, copy:
   - **Cloud Name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`

### D. Web Push VAPID Keys (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`)
Run this once inside `mppsc-prep-arena/`:
```bash
npx web-push generate-vapid-keys
```
Copy the **Public Key** → `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and **Private Key** → `VAPID_PRIVATE_KEY`.

### E. Cron Secret (`CRON_SECRET`)
Generate a random 32-char string (e.g., `openssl rand -hex 16` or in PowerShell `[guid]::NewGuid().ToString("N")`) and paste it into `CRON_SECRET`.

---

## 2. Local Setup & Database Seed

```bash
cd mppsc-prep-arena
npm install
npx supabase login
npx supabase link --project-ref <YOUR_PROJECT_REF>
npm run db:push
npm run seed
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 3. Deploy to Vercel via GitHub

1. **Push your code to GitHub**
   ```bash
   cd mppsc-prep-arena
   git init
   git add .
   git commit -m "Initial scaffold: MPPSC Prep Arena"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/mppsc-prep-arena.git
   git push -u origin main
   ```
   *(Make sure `.env.local` is NOT committed — `.gitignore` already excludes `.env*`.)*

2. **Import into Vercel**
   - Go to [vercel.com/new](https://vercel.com/new) → **Continue with GitHub** → Select `mppsc-prep-arena`.
   - Framework Preset: **Next.js** (auto-detected).

3. **Add Environment Variables in Vercel**
   - Expand **Environment Variables** and add all keys from `.env.local`.
   - Change `NEXT_PUBLIC_SITE_URL` to your Vercel URL (e.g. `https://mppsc-prep-arena.vercel.app`).
   - Click **Deploy**.

4. **Update Supabase Auth Redirect URLs**
   - In Supabase Dashboard → **Authentication → URL Configuration**:
     - **Site URL**: `https://mppsc-prep-arena.vercel.app`
     - **Redirect URLs**: add `https://mppsc-prep-arena.vercel.app/**` and `http://localhost:3000/**`.

5. **Enable Auto-Deployments**
   - Every `git push origin main` will automatically rebuild and deploy to Vercel.
