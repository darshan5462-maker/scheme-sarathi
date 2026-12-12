# SchemeSarathi – Government Scheme Assistant

A bilingual (**English & Kannada / ಕನ್ನಡ**) civic-tech web application helping citizens discover verified Central and Karnataka government welfare schemes, check eligibility transparently, prepare required documents, track personal application progress, and ask grounded questions via an AI RAG assistant.

## Technology Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Radix/shadcn-style UI primitives, Lucide icons
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Auth, pgvector + Full-Text Search, Edge Functions)
- **AI & RAG:** Server-side Supabase Edge Function (`scheme-assistant`) with prompt-injection hardening, rate limiting, and approved-content-only retrieval
- **Hosting:** Vercel (Frontend) + Supabase (Backend/Database/Functions)

## Quick Start
```bash
npm install
cp .env.example .env.local
npm run dev
```

If `.env.local` is not configured with live Supabase keys yet, SchemeSarathi runs in **Local Preview Mode** using the sample records in `src/data/sampleSchemes.ts` and browser `localStorage` so every workflow can be inspected immediately.

## Documentation
- [Setup, Database & Deployment Guide](docs/SETUP_AND_DEPLOYMENT.md)
- [Testing & Verification Guide](docs/TESTING.md)
- [Concise Project Report](docs/PROJECT_REPORT.md)
