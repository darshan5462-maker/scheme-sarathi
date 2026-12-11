# Testing & Verification Instructions

## 1. Automated Unit & Component Tests
Run the Vitest suite:
```bash
npm run test
```
Run TypeScript strict type-checking and production Vite build:
```bash
npm run typecheck
npm run build
```

### What is covered by automated tests
- **`src/test/eligibilityEngine.test.ts`**
  - Verifies deterministic statuses: `"Potentially Eligible"`, `"More Information Required"`, and `"Criteria Not Matched"`.
  - Confirms missing profile attributes never trigger a false rejection.
  - Confirms conditions requiring official portal verification remain separated.
- **`src/test/ragAndCitations.test.ts`**
  - Verifies Kannada Unicode auto-detection (`kn`) vs English (`en`).
  - Verifies verified schemes return official `.gov.in` citations.
  - Verifies `sample_testing` / unverified schemes are excluded from authoritative RAG claims with an explicit notice.
- **`src/test/appUi.test.tsx`**
  - Verifies Landing Page hero headline, primary/secondary CTAs, and live English ↔ ಕನ್ನಡ language toggle.

## 2. Manual Security & Functional Verification Checklist
- **Authentication & RLS:**
  - Verify `profiles`, `saved_schemes`, `application_tracking`, `document_checklists`, `chat_sessions`, and `chat_messages` allow access only when `auth.uid() = user_id`.
  - Verify non-admin users receive permission denied (`42501`) when calling `get_admin_analytics()` or attempting writes on `schemes`.
- **Source Accuracy:**
  - Confirm `scheme_knowledge_chunks` policy restricts public/AI reads to `is_approved = true` AND `publication_status = 'published'` AND `verification_status = 'verified'`.
- **Accessibility:**
  - Navigate Navbar, filters, checklist checkboxes, and language toggle via `Tab` / `Enter` / `Space`.
  - Verify focus outlines and skip-to-content link.
