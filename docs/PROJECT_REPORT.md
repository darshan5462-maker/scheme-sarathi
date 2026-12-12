# SchemeSarathi – Concise Project Report

## 1. Objective
SchemeSarathi simplifies access to verified Central Government and Karnataka State welfare schemes for citizens in **English and Kannada (ಕನ್ನಡ)**. It bridges the gap between scattered official portals and citizens by providing transparent rule-based eligibility checks, document preparation checklists, personal application tracking, and an evidence-grounded bilingual AI assistant.

## 2. Architecture Summary
- **Frontend (`src/`):** Modular React + TypeScript + Vite SPA styled with Tailwind CSS using an accessible civic navy, teal, and saffron palette.
- **Bilingual Support (`src/i18n/`, `scheme_translations`):** Full UI and scheme content translations in English (`en`) and Kannada (`kn`), plus Unicode script detection for queries.
- **Database (`supabase/migrations/`):** Normalized 15-table PostgreSQL schema with Row Level Security (RLS), `pgvector` embeddings + `tsvector` full-text search, server-side `admin_roles` verification, and privacy-preserving aggregate analytics RPC (`get_admin_analytics`).
- **Deterministic Eligibility Engine (`src/lib/eligibilityEngine.ts`):** Evaluates structured `eligibility_rules` against optional, non-sensitive user attributes. Separates matched rules, mismatches, missing information, and checks requiring official verification into three clear statuses (*Potentially Eligible*, *More Information Required*, *Criteria Not Matched*).
- **AI & RAG Pipeline (`supabase/functions/scheme-assistant/`):** Retrieves only administrator-approved, verified scheme chunks, sanitizes retrieved evidence against prompt injection, strips PII from user context, enforces per-minute rate limits, and cites official `.gov.in` portals.

## 3. Sample Data & Verification Governance
Initial seed records (`supabase/seed.sql` and `src/data/sampleSchemes.ts`) cover 8 Central & Karnataka schemes across Education, Agriculture, Women & Child Welfare, Employment, Healthcare, Housing, and Social Welfare. Records marked `sample_testing` or `needs_review` are visibly badged in the UI and excluded from authoritative AI answers until reviewed and approved in the protected Admin Portal (`/admin`).
