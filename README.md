# IPL Guru — Deployment Guide

Full stack: Next.js 14 + Supabase (Postgres) + Vercel

---

## Step 1 — Get your Anthropic API key

1. Go to https://console.anthropic.com
2. Sign in or create an account
3. Click "API Keys" → "Create Key"
4. Copy the key — you will need it in Step 4

---

## Step 2 — Set up Supabase (free, no credit card)

1. Go to https://supabase.com and click "Start for free"
2. Sign up with GitHub or email
3. Click "New project" — give it a name like `ipl-guru`, set a database password, pick a region close to India (Singapore works well)
4. Wait ~2 minutes for it to spin up
5. In the left sidebar go to **SQL Editor** → click "New query"
6. Open the file `schema.sql` from this project, paste the entire contents, and click **Run**
7. You should see "Success. No rows returned"
8. Now go to **Project Settings → API**
9. Copy two values:
   - **Project URL** (looks like `https://xyzxyz.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

---

## Step 3 — Push your code to GitHub

1. Go to https://github.com and create a new repository called `ipl-guru`
2. Make it private if you want
3. On your computer, open a terminal in the project folder and run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ipl-guru.git
git push -u origin main
```

---

## Step 4 — Deploy to Vercel

1. Go to https://vercel.com and sign up with your GitHub account
2. Click "Add New Project"
3. Import your `ipl-guru` repository
4. Under **Environment Variables**, add these three:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | the key from Step 1 |
| `NEXT_PUBLIC_SUPABASE_URL` | the Project URL from Step 2 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon key from Step 2 |

5. Click **Deploy**
6. Wait ~1 minute — Vercel will give you a live URL like `https://ipl-guru-xyz.vercel.app`

That is your submitted URL.

---

## Running locally (optional)

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file
cp .env.example .env.local
# Fill in the three values in .env.local

# 3. Start the dev server
npm run dev

# 4. Open http://localhost:3000
```

---

## What gets stored in Postgres

Each browser gets a random session ID stored in localStorage.
The `sessions` table stores:
- `session_id` — anonymous UUID per browser
- `messages` — full chat history as JSON
- `team` — which IPL team theme the user picked
- `updated_at` — last active time

No login required. No personal data collected.

---

## Project structure

```
ipl-guru/
├── src/
│   ├── app/
│   │   ├── page.tsx          ← main chatbot UI
│   │   ├── layout.tsx        ← HTML shell
│   │   ├── globals.css       ← reset styles
│   │   └── api/
│   │       ├── chat/
│   │       │   └── route.ts  ← proxies Anthropic API (keeps key secret)
│   │       └── session/
│   │           └── route.ts  ← saves/loads chat from Supabase
│   └── lib/
│       └── supabase.ts       ← Supabase client
├── schema.sql                ← run once in Supabase SQL editor
├── .env.example              ← copy to .env.local
├── package.json
└── next.config.js
```
