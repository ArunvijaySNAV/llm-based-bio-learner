# Fix Your Environment Variables

## Critical: DATABASE_URL Format

Your current DATABASE_URL is incomplete. It needs to be in PostgreSQL connection string format.

### Current (Incorrect):
```
DATABASE_URL=https://ehnwtfqlftskkorgcpem.supabase.co
```

### Required Format:
```
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
```

## How to Get Your Supabase Connection String

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**: `ehnwtfqlftskkorgcpem`
3. **Navigate to**: Settings → Database
4. **Find**: "Connection string" section
5. **Copy**: The "Connection pooling" URL (recommended) or "Direct connection" URL
6. **Replace**: `[YOUR-PASSWORD]` with your actual database password

### Example:
```
DATABASE_URL=postgresql://postgres.xxxxx:your_password_here@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

## Update Your .env.local File

1. Open `.env.local` (create it if it doesn't exist: `cp .env.example .env.local`)
2. Update the DATABASE_URL line with the correct format
3. Save the file

## Verify Qdrant URL

Your Qdrant URL looks correct, but make sure it includes the protocol:
- ✅ Correct: `https://a9b8e48a-3dfa-447c-a21a-6e3d62e48e89.us-west-2-0.aws.cloud.qdrant.io`
- ❌ Wrong: `a9b8e48a-3dfa-447c-a21a-6e3d62e48e89.us-west-2-0.aws.cloud.qdrant.io`

## Complete .env.local Template

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_Z2VuZXJvdXMtbW9uYXJjaC05MC5jbGVyay5hY2NvdW50cy5kZXYk
CLERK_SECRET_KEY=sk_test_UofqxzCdtzJ6EUoIv4P7oR4Ep4PjH8pg0ews9bw8B8
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# OpenAI
OPENAI_API_KEY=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

# Qdrant Vector Database
QDRANT_URL=https://a9b8e48a-3dfa-447c-a21a-6e3d62e48e89.us-west-2-0.aws.cloud.qdrant.io
QDRANT_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.WDpVoaO-QlDAkgPj2ucVCzpro5aEnOXbiJNq5F5ZQuU
QDRANT_COLLECTION_NAME=biotech_knowledge

# PostgreSQL Database - FIX THIS LINE!
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.ehnwtfqlftskkorgcpem.supabase.co:5432/postgres

# PostHog Analytics
NEXT_PUBLIC_POSTHOG_KEY=phc_4LHeq7UnTP26PWFJCNBgBuFSIEPTylJN6KXuScHHkgx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

## After Fixing DATABASE_URL

Run these commands in order:

```bash
# 1. Install dependencies (if not done)
npm install

# 2. Push database schema
npm run db:push

# 3. Setup Qdrant collection
npm run setup-db

# 4. Seed content (this takes a few minutes)
npm run seed

# 5. Start dev server
npm run dev
```

## Need Help Finding Your Supabase Password?

1. Go to Supabase Dashboard → Your Project
2. Settings → Database
3. Look for "Database password" section
4. If you forgot it, you can reset it there
