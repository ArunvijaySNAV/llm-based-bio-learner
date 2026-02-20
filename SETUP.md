# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your API keys:
   - Clerk authentication keys
   - OpenAI API key
   - Qdrant URL and API key (if using cloud)
   - PostgreSQL connection string
   - PostHog keys (optional)

3. **Start Databases (Docker)**
   ```bash
   docker-compose up -d
   ```
   This starts PostgreSQL and Qdrant locally.

   **OR** use cloud services:
   - PostgreSQL: Supabase, Neon, or similar
   - Qdrant: Qdrant Cloud or self-hosted

4. **Setup Database Schema**
   ```bash
   npm run db:push
   ```

5. **Seed Content**
   ```bash
   npm run seed
   ```
   This populates Qdrant with sample biotech content.

6. **Start Development Server**
   ```bash
   npm run dev
   ```

7. **Open Browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

Required:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk publishable key
- `CLERK_SECRET_KEY` - Clerk secret key
- `OPENAI_API_KEY` - OpenAI API key
- `DATABASE_URL` - PostgreSQL connection string
- `QDRANT_URL` - Qdrant instance URL

Optional:
- `QDRANT_API_KEY` - Qdrant API key (if using cloud)
- `NEXT_PUBLIC_POSTHOG_KEY` - PostHog key for analytics
- `NEXT_PUBLIC_POSTHOG_HOST` - PostHog host URL

## Database Management

- **View database**: `npm run db:studio` (opens Drizzle Studio)
- **Generate migrations**: `npm run db:generate`
- **Push schema changes**: `npm run db:push`

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running (check with `docker ps`)
- Verify `DATABASE_URL` is correct
- Check database credentials

### Qdrant Connection Issues
- Ensure Qdrant is running (check with `docker ps`)
- Verify `QDRANT_URL` is correct
- If using cloud, ensure `QDRANT_API_KEY` is set

### OpenAI API Issues
- Verify `OPENAI_API_KEY` is set correctly
- Check API quota/limits
- Ensure you have access to GPT-4 models

### Clerk Authentication Issues
- Verify Clerk keys are set correctly
- Check Clerk dashboard for correct URLs
- Ensure callback URLs are configured

## Production Deployment

1. Set all environment variables in your hosting platform
2. Run `npm run build` to build the application
3. Run `npm run db:push` to setup production database
4. Run `npm run seed` to seed production content (if needed)
5. Deploy using your preferred platform (Vercel, Railway, etc.)

## Architecture Notes

- **RAG System**: Uses OpenAI embeddings + Qdrant for vector search
- **LLM**: GPT-4o for content generation
- **Database**: PostgreSQL for structured data, Qdrant for vectors
- **Auth**: Clerk for user management
- **Analytics**: PostHog + custom PostgreSQL tracking

## Content Safety

The platform includes content safety measures:
- No wet-lab protocols
- No step-by-step experiment instructions
- Educational explanations only
- Source citations for all generated content
