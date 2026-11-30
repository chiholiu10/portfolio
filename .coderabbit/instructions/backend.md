---
id: backend-cross-file-review
name: Backend cross-file review
paths:
  - "apps/matcher-api/**"
exclude:
  - "apps/matcher-api/test_*.py"
---

Review only issues introduced by this pull request.

Focus on cross-file correctness, authentication and authorization boundaries,
input limits, API contracts, failure handling, privacy, concurrency, capacity
controls, and compatibility with the frontend and shared matcher contracts.
Check that error responses remain safe and stable and that sensitive vacancy
or portfolio content cannot leak through logs.

Ignore Python style, formatting, and simple refactoring suggestions. Sourcery
and the existing deterministic tooling own Python-specific review. Do not
repeat CodeQL, Trivy, SonarCloud, or unit-test findings without adding concrete
cross-file context. Preserve the existing FastAPI architecture and module
boundaries.
