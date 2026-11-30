---
id: frontend-review
name: Frontend review
paths:
  - "apps/web/**"
  - "packages/matcher-contracts/**"
exclude:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

Review only issues introduced by this pull request.

This frontend uses the Next.js Pages Router. Review Pages Router behavior,
`getServerSideProps` and `getStaticProps` contracts, API route boundaries,
hydration and browser/server mismatches, React hook dependencies, stale
closures, unnecessary re-renders, unsafe HTML rendering, and missing loading,
empty, and error states. Check whether changes break shared Zod contracts,
accessibility, responsive behavior, or existing user flows.

Do not apply App Router, Server Component, `loading.tsx`, or `error.tsx` rules
unless an App Router is actually introduced in the changed code.

Ignore style, formatting, and import ordering. ESLint and Prettier enforce
those concerns. Do not repeat TypeScript compiler findings or deterministic CI
results. Preserve the existing repository architecture, atomic component
boundaries, styling conventions, and module boundaries. Suggest architectural
restructuring only when the changed code creates a concrete correctness,
security, performance, accessibility, or maintainability risk.
