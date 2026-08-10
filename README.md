# StatLearn — Interactive Statistics Learning Platform

An interactive self-learning platform for Statistics with AI-powered tutoring, built for COMP1016.

## Overview

StatLearn is a comprehensive statistics learning platform that combines interactive visualizations, hands-on exercises, and intelligent practice to help students master statistical concepts. Built with modern web technologies and powered by AI tutoring.

### Key Features

- **Interactive Learning**: Engage with statistics concepts through interactive visualizations and exercises
- **AI-Powered Tutoring**: Get help from an AI assistant for challenging questions
- **Gamification**: Earn XP, maintain streaks, and unlock achievements as you learn
- **Spaced Repetition**: Review difficult concepts at optimal intervals using SRS algorithms
- **Adaptive Quizzes**: Practice questions that adapt to your skill level
- **Progress Tracking**: Monitor your learning progress across courses and topics

### Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: NextAuth.js with Credentials provider and bcrypt
- **ORM**: Prisma
- **AI Integration**: NVIDIA NIM API for question grading and explanations
- **Deployment**: Vercel (hosting), Supabase (database)

### Courses

Currently supports COMP1016 with topics including:
- Probability distributions
- Sampling and Central Limit Theorem
- Confidence intervals
- Hypothesis testing (one-sample and two-sample)
- ANOVA
- Chi-square tests
- Non-parametric methods
- Simple linear regression

## Getting Started

### Prerequisites

- Node.js 24+
- npm or another package manager
- Supabase account (for database)
- NVIDIA API key (for AI features)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/IVFSS/statlearn.git
cd statlearn
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy .env.local.example to .env.local
cp .env.local.example .env.local

# Edit .env.local with your configuration:
# - DATABASE_URL: Your Supabase PostgreSQL connection string
# - NEXTAUTH_SECRET: A random secret for NextAuth
# - NEXTAUTH_URL: Your deployment URL
# - NVIDIA_API_KEY: Your NVIDIA NIM API key
# - SUPABASE_URL and SUPABASE_ANON_KEY: Your Supabase project credentials
```

4. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

### Database Setup

1. Install the Supabase CLI:
```bash
npm install -g supabase
```

2. Link to your Supabase project:
```bash
npx supabase link --project-ref YOUR_PROJECT_REF
```

3. Push the database schema:
```bash
npx supabase db push
```

## Deployment

The application is deployed on Vercel with Supabase as the database backend.

### Production URL
https://statlearn-nu.vercel.app

### Environment Variables
Ensure the following variables are set in your Vercel project settings:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `NEXTAUTH_URL` | Your deployment URL |
| `NEXTAUTH_SECRET` | Random secret for NextAuth sessions |
| `NVIDIA_API_KEY` | NVIDIA NIM API key for AI features |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SECRET_KEY` | Supabase service role key |

## Project Structure

```
statlearn/
├── content/              # Course content and exercise data
├── prisma/               # Prisma schema and migrations
│   ├── schema.prisma     # Database schema definition
│   └── migrations/       # Database migrations
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── api/          # API routes
│   │   ├── auth/         # Authentication pages
│   │   └── learn/        # Learning interface
│   ├── components/       # React components
│   ├── lib/              # Business logic and utilities
│   ├── hooks/            # Custom React hooks
│   └── types/            # TypeScript type definitions
└── public/               # Static assets
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run check` - Run all checks (lint + typecheck + build)

### Database Management

- `npx prisma studio` - Open Prisma Studio to manage the database
- `npx supabase db push` - Push schema changes to Supabase
- `npx prisma generate` - Regenerate Prisma client

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a pull request

## License

MIT License

© 2025 StatLearn

## Acknowledgments

- COMP1016 course at [University]
- Auth.js team for authentication infrastructure
- Prisma team for the excellent ORM
- Supabase for open-source tooling