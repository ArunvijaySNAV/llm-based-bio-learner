# Quick Start Guide

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Fix DATABASE_URL Format

Your `.env.local` file needs the DATABASE_URL in the correct format. For Supabase, it should look like:

```
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
```

**To get your Supabase connection string:**
1. Go to your Supabase project dashboard
2. Navigate to Settings → Database
3. Copy the "Connection string" under "Connection pooling"
4. Replace `[YOUR-PASSWORD]` with your database password

**Example format:**
```
DATABASE_URL=postgresql://postgres.xxxxx:password@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

### 3. Verify Environment Variables

Make sure your `.env.local` file has all required variables:
- ✅ Clerk keys (you have these)
- ✅ OpenAI API key (you have this)
- ✅ Qdrant URL and API key (you have these)
- ⚠️ DATABASE_URL (needs to be in PostgreSQL format)
- ✅ PostHog keys (optional, you have these)

### 4. Setup Database Schema

```bash
npm run db:push
```

This creates all the necessary tables in your PostgreSQL database.

### 5. Setup Qdrant Collection

The collection will be created automatically when you seed content, but you can verify it exists:

```bash
npm run setup-db
```

### 6. Seed Biotech Content

This populates Qdrant with sample biotech content for RAG:

```bash
npm run seed
```

**Note:** This will take a few minutes as it generates embeddings for all content chunks.

### 7. Start Development Server

```bash
npm run dev
```

### 8. Open Your Browser

Navigate to: http://localhost:3000

You should see the sign-in page. Create an account and start exploring!

## Troubleshooting

### Database Connection Error

If you see database connection errors:
1. Verify your DATABASE_URL format is correct (must start with `postgresql://`)
2. Check that your Supabase project is active
3. Ensure your database password is correct
4. Try using the "Connection pooling" URL from Supabase settings

### Qdrant Connection Error

If Qdrant connection fails:
1. Verify QDRANT_URL is correct (should be your Qdrant Cloud URL)
2. Check QDRANT_API_KEY is set
3. Ensure your Qdrant collection name matches QDRANT_COLLECTION_NAME

### OpenAI API Error

If you see OpenAI errors:
1. Verify OPENAI_API_KEY is correct
2. Check your OpenAI account has credits/quota
3. Ensure you have access to GPT-4 models

### Module Generation Fails

If module generation fails:
1. Check that content was seeded: `npm run seed`
2. Verify Qdrant has content (check Qdrant dashboard)
3. Check OpenAI API key and quota

## Next Steps

1. **Generate a Learning Module**: Go to `/learn` and enter a topic like "DNA structure"
2. **Take a Quiz**: Go to `/quiz` and generate a quiz on any biotech topic
3. **View Dashboard**: Check `/dashboard` to see your progress and analytics
4. **Explore Learning Path**: Visit `/progress` to see your adaptive learning path

## Common Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio (database GUI)
- `npm run seed` - Seed biotech content into Qdrant

## Need Help?

Check the main README.md and SETUP.md files for more detailed information.
