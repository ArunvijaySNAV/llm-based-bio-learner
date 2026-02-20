# AI-Powered Biotechnology Learning Platform

A comprehensive, AI-driven personalized learning platform for biotechnology education featuring RAG-based content generation, adaptive quizzes, personalized learning paths, and analytics.

## Features

- 🤖 **LLM-Powered Learning**: Personalized learning modules generated using GPT-4 with RAG
- 📚 **RAG-Based Factual Grounding**: All content is grounded in verified biotech knowledge
- 🎯 **Adaptive Quizzes**: Auto-evaluated quizzes with detailed feedback
- 📊 **Personalized Learning Paths**: AI-driven adaptive learning based on performance
- 📈 **Analytics Dashboard**: Track progress, identify weak topics, and monitor performance
- 🎨 **Modern UI/UX**: Google Stitch-inspired design with glassmorphism effects

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **Backend**: Next.js API Routes, LangChain, OpenAI GPT-4
- **Vector DB**: Qdrant
- **Database**: PostgreSQL + Drizzle ORM
- **Authentication**: Clerk
- **Analytics**: PostHog

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or cloud)
- Qdrant instance (local or cloud)
- API keys for: OpenAI, Clerk, PostHog

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd llm-based-bio-learner
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your API keys and configuration
```

4. Setup databases:

**Option A: Docker (Local Development)**
```bash
docker-compose up -d
```

**Option B: Cloud Services**
- PostgreSQL: Use Supabase, Neon, or similar
- Qdrant: Use Qdrant Cloud or self-hosted

5. Run database migrations:
```bash
npm run db:push
```

6. Seed initial content:
```bash
npm run seed
```

7. Start development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Protected dashboard routes
│   └── api/               # API endpoints
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── learning/         # Learning components
│   ├── quiz/             # Quiz components
│   └── dashboard/        # Dashboard components
├── lib/                  # Core libraries
│   ├── db/              # Database setup
│   ├── qdrant/          # Qdrant client
│   ├── rag/             # RAG implementation
│   ├── llm/             # LLM utilities
│   └── analytics/       # Analytics
├── scripts/             # Utility scripts
└── types/               # TypeScript types
```

## Environment Variables

See `.env.example` for all required environment variables.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio
- `npm run seed` - Seed biotech content into Qdrant
- `npm run setup-db` - Initialize database

## Safety & Content Policy

This platform includes content safety measures:
- No wet-lab protocols or step-by-step experiment instructions
- Educational explanations only
- All content is grounded in verified sources
- Source citations for all generated content

## License

MIT
