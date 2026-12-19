# Chiho Liu · Portfolio and AI vacancy matcher

[![CI](https://github.com/chiholiu10/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/chiholiu10/portfolio/actions/workflows/ci.yml)

A production-oriented portfolio monorepo built with Next.js, React, TypeScript, FastAPI and Contentful. It combines CMS-managed case studies with an evidence-based vacancy matcher, a contact flow and an optional AI career assistant.

## Features

- **Portfolio:** responsive project overview and case-study pages backed by Contentful.
- **Vacancy matcher:** accepts text, PDFs and phone photos and connects concrete developer requirements to verified project evidence.
- **Evidence journey:** prioritizes matching projects without hiding unsupported requirements or inventing experience.
- **Contact form:** validated Node.js API with rate limiting, Supabase persistence and optional Resend notification.
- **Career assistant:** retrieval-based portfolio assistant with privacy controls and optional history. Visibility is controlled through Contentful.
- **Delivery platform:** Docker environments, automated evaluation, security checks and gated Vercel deployment.

## Repository structure

```text
apps/
  web/                 Next.js UI, Contentful loaders and public API gateway
  matcher-api/         Private FastAPI vacancy-analysis service
packages/
  matcher-contracts/   Shared TypeScript request and response contracts
evaluation/            Versioned matcher scenarios, thresholds and results
supabase/              SQL for contact, analytics and optional assistant history
tests/security/        Playwright accessibility, security and user-flow tests
scripts/               Development, evaluation, migration and production tooling
docs/                  Detailed architecture and operational documentation
```

## Architecture

```text
Browser
  |
  +-- Portfolio -----------> Next.js ----------> Contentful GraphQL
  |
  +-- Vacancy/photo/PDF ---> Next.js API gateway
  |                            |-- validation, masking and rate limiting
  |                            |-- document normalization and extraction
  |                            +--> private FastAPI matcher
  |                                   |-- Gemini requirement extraction
  |                                   |-- deterministic taxonomy fallback
  |                                   +-- evidence ranking and validation
  |
  +-- Contact form --------> Next.js API ------> Supabase
  |                                               +-- optional Resend email
  |
  +-- Career assistant ----> Next.js API ------> retrieval + Groq/Gemini
                                                  +-- optional history
```

The browser never receives provider keys, the Supabase service-role key or the matcher token. Next.js is the public trust boundary; FastAPI is an authenticated private service.

## Vacancy matcher

The matcher explains evidence instead of producing an unsupported suitability score:

1. The browser accepts pasted text or a supported document.
2. Next.js validates the request, masks extracted text before matching, rate-limits usage and loads published evidence from a five-minute server cache backed by Contentful.
3. FastAPI extracts concrete developer requirements. Gemini is used when configured; a labelled deterministic taxonomy remains available as fallback.
4. Requirements are matched only against verified claims belonging to published projects.
5. Results distinguish verified, transferable, profile, manual-review and missing evidence.

Role titles and broad soft skills are context rather than proof of a developer tool. Unknown tools remain visible for manual review. Raw vacancy text and documents are not persisted; optional analytics store aggregate outcome metadata only.

### Python matcher architecture

The private matcher is a Python package under `apps/matcher-api/matcher_api`. It is intentionally a small modular service rather than a distributed or fully layered system. Its modules have the following responsibilities:

- `matcher_api/server.py`: FastAPI transport, authentication, request validation, capacity admission and response handling.
- `matcher_api/matcher.py`: application orchestration and evidence ranking.
- `matcher_api/contracts.py`: typed internal projects, requirements and result contracts.
- `matcher_api/extractors.py`: provider-independent requirement-extraction interface.
- `matcher_api/vacancy_analysis.py`: deterministic requirement classification and normalization.
- `matcher_api/taxonomy.py`: canonical domain taxonomy and skill detection.
- `matcher_api/requirement_extractor.py`: Gemini and deterministic extractor implementations, response validation and retries.
- `matcher_api/settings.py`, `matcher_api/capacity.py` and `matcher_api/request_context.py`: runtime configuration and infrastructure concerns.

Dependencies flow inward from transport to orchestration and domain logic:

```text
server
  -> matcher
       -> requirement_extractor -> settings, request_context, taxonomy
       -> vacancy_analysis      -> taxonomy
       -> taxonomy
```

Domain and analysis modules must not import `server`. The matcher depends on the `RequirementExtractor` protocol rather than Gemini directly. New HTTP or provider-specific behavior belongs at the service boundary; deterministic matching and classification must remain usable without FastAPI or Gemini. This keeps imports acyclic, makes provider behavior replaceable in tests and preserves keyword matching when the external AI provider is unavailable.

Import Linter enforces these boundaries in CI through `yarn lint:python:imports`; Ruff and Pyright cover code quality and type safety separately.

This modular-monolith decision favors a small deployment surface, explicit failure behavior and straightforward testing over additional abstraction. Reconsider the structure when the service gains multiple independent use cases, persistent storage, background jobs or separate owning teams. The rationale and dependency rules are recorded in [ADR-0001](docs/decisions/0001-python-matcher-modular-monolith.md).

### Mobile document upload

The upload path accepts PDFs and common phone image formats, including JPEG, PNG, WebP, AVIF and HEIC/HEIF input. Images are decoded in the browser, resized to a maximum dimension of 2,048 pixels and encoded as JPEG before upload.

- Source images may be up to **25 MB**.
- PDFs and normalized API payloads may be up to **3 MB**.
- HEIC/HEIF is converted to JPEG when needed.
- Empty, generic and vendor-specific phone MIME types can fall back to a known extension.
- Small supported originals can bypass Canvas compression when an older browser lacks that capability.
- Request timeouts use `AbortController` instead of depending on newer `AbortSignal.timeout` support.
- Server-side signature checks do not trust filenames or browser MIME values.
- Files are sent to Google Gemini for text extraction before text-level masking is possible. The interface discloses this and warns against uploading sensitive personal information.

Playwright covers the complete upload interaction in iPhone and Android device profiles. This protects the supported web platform but cannot guarantee cameras or browsers without standard File, Blob, Canvas or JavaScript APIs.

## Frontend and content architecture

The UI follows Atomic Design:

- `components/atoms`: small visual and motion primitives.
- `components/molecules`: reusable combinations such as headings and project cards.
- `components/organisms`: complete sections, vacancy matcher, contact and assistant.
- `components/templates`: page composition without CMS queries.
- `pages`: routing, data loading and API endpoints.
- `lib/contentful`: GraphQL client, queries, section IDs and loaders.
- `styles`: shared theme, tokens, breakpoints and global styling.

ESLint enforces dependency direction between UI layers. Contentful responses are validated with Zod at the server boundary. Invalid or ambiguous project data fails explicitly rather than generating unstable URLs or silent substitutes.

Project IDs are stable route identifiers. Archived projects are excluded from cards, routes and matcher evidence. Portfolio copy, project metadata, tools and labels are managed in Contentful instead of being duplicated in components.

## Technology

| Area     | Stack                                                           |
| -------- | --------------------------------------------------------------- |
| Frontend | Next.js 16, React 19, TypeScript, styled-components, Motion     |
| Backend  | Next.js API routes, FastAPI, Pydantic, Uvicorn                  |
| Content  | Contentful GraphQL API                                          |
| AI       | Gemini, Groq, retrieval and deterministic fallback rules        |
| Data     | Supabase PostgreSQL and optional pgvector retrieval             |
| Testing  | Jest, Testing Library, Python unittest, Playwright, axe         |
| Quality  | ESLint, Prettier, Ruff, Pyright, SonarCloud, Husky              |
| Security | CodeQL, Trivy, dependency review, container and CSP checks      |
| Delivery | GitHub Actions, Vercel, Docker and Docker Compose               |
| Review   | CodeRabbit for broad review; Sourcery for focused Python review |

Phoenix is available only as an optional local tool through `docker-compose.tools.yml`. It is not part of the application runtime.

## Requirements and environment

- Node.js 22
- Yarn Classic 1.22
- Python 3.13 for native matcher development
- Docker Desktop for Docker development and production simulation

Create a local environment file:

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variables                                                  | Purpose                                             |
| ---------------------------------------------------------- | --------------------------------------------------- |
| `CONTENTFUL_*`                                             | Server-side Contentful delivery access              |
| `MATCHER_API_URL`, `MATCHER_API_TOKEN`                     | Private FastAPI connection and authentication       |
| `GEMINI_*`                                                 | Document and requirement extraction                 |
| `GROQ_*`                                                   | Optional assistant provider                         |
| `SUPABASE_*`                                               | Persistence, retrieval, analytics and rate limiting |
| `CAREER_AGENT_*`                                           | Assistant privacy, origins, history and limits      |
| `CONTACT_*`, `RESEND_API_KEY`                              | Contact security and optional email                 |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Intentionally public contact links                  |
| `VACANCY_ALLOWED_ORIGINS`, `TRUST_PROXY`                   | Vacancy origins and explicit trusted-proxy handling |

Never expose provider keys, matcher tokens or the Supabase service-role key through `NEXT_PUBLIC_`. Do not commit environment files, Phoenix credentials or production exports.

## Development

Install dependencies once:

```bash
yarn install --frozen-lockfile
yarn setup:python
```

Start the complete application:

```bash
yarn dev
```

`yarn dev` chooses Docker when Docker is available and `apps/web/.env` exists. Otherwise it starts Next.js and FastAPI as local processes and verifies both services before reporting readiness.

- Website: `http://localhost:3100`
- Homepage matcher: `http://localhost:3100/#vacancy-match`
- Dedicated matcher page: `http://localhost:3100/match`
- Native FastAPI readiness: `http://127.0.0.1:8000/ready`

Do not use `yarn dev:web` alone to test matching: document extraction can succeed while analysis fails because FastAPI is absent. For explicit native development use two terminals:

```bash
yarn dev:web
yarn dev:python
```

For explicit Docker development, create `apps/web/.env` and run `yarn dev:docker`.

## Commands

| Command                                    | Purpose                                            |
| ------------------------------------------ | -------------------------------------------------- |
| `yarn dev`                                 | Start the complete development stack automatically |
| `yarn dev:local`                           | Force native Next.js and FastAPI development       |
| `yarn dev:docker`                          | Force Docker Compose development                   |
| `yarn dev:web`                             | Start only Next.js                                 |
| `yarn dev:python`                          | Start only FastAPI                                 |
| `yarn dev:stop`                            | Stop Docker development services                   |
| `yarn build`                               | Check Prettier and build Next.js                   |
| `yarn lint` / `yarn lint:python`           | Run ESLint / Ruff                                  |
| `yarn typecheck` / `yarn typecheck:python` | Run TypeScript / Pyright                           |
| `yarn test --runInBand`                    | Run Jest                                           |
| `yarn test:python`                         | Run Python tests                                   |
| `yarn security:browser`                    | Run Playwright security and user flows             |
| `yarn eval:matcher:check`                  | Enforce matcher evaluation thresholds              |
| `yarn test:docker`                         | Build and test the matcher container               |
| `yarn verify`                              | Run the complete local CI suite                    |
| `yarn prod:check`                          | Build, start and smoke-test production Compose     |

## Testing and evaluation

- Jest covers components, upload preprocessing, APIs, contracts, privacy and fallbacks.
- Python tests cover authentication, capacity, extraction, taxonomy and ranking.
- The matcher evaluation runs versioned Dutch and English scenarios against explicit precision, recall and unsupported-claim thresholds.
- Playwright checks deployment behaviour, CSP, accessibility, evidence navigation and mobile photo upload.
- Docker integration tests validate health, readiness, authentication and crash recovery.

The evaluation set is regression coverage for its defined frontend, full-stack, platform and applied-AI scenarios. It is not universal coverage of every vacancy.

## Security and privacy

- Origin checks reduce cross-site misuse of public APIs.
- Zod and Pydantic validate payloads at trust boundaries.
- Distributed production limits protect contact, assistant, extraction and matching endpoints.
- Pasted vacancy and assistant text is masked before relevant provider calls; uploaded files require explicit disclosure because extraction precedes masking.
- Document signatures are verified server-side.
- Privileged credentials remain server-side.
- CSP, HSTS, clickjacking and MIME-sniffing protections are enabled.
- Production containers are read-only, drop capabilities and use `no-new-privileges`.
- Matcher requests use bearer authentication, bounded payloads, concurrency limits and request IDs.
- Raw vacancies are not stored. Optional assistant history is disabled unless enabled.
- Contact persistence uses row-level security and a retention workflow.

Review the SQL in `supabase/` before enabling persistence in a new environment.

## Reliability

FastAPI exposes `/health` and `/ready`. Each process admits at most four simultaneous analyses, allows a bounded waiting queue and returns `503 MATCHER_BUSY` with `Retry-After` when full. A distributed global request limit also bounds aggregate traffic across replicas. The interface preserves the vacancy and shows a retry message.

The gateway retries only connection failures before Python receives work; it does not duplicate timed-out analysis. Production containers have health checks, restart policies, memory limits and crash-recovery tests. See [matcher reliability](docs/matcher-reliability.md).

## CI/CD and review automation

Every pull request and push to `main` enters a change-aware GitHub Actions workflow covering relevant formatting, lint, type, unit, evaluation, build, runtime and security jobs. Security includes CodeQL, Trivy, dependency review, configuration checks and container scanning. SonarCloud supplies the maintainability and coverage gate; CodeRabbit and Sourcery provide complementary review guidance.

Conditional results are collected by the required `4 · CI quality gate`. A failed required check blocks deployment. On `main`, the workflow builds a Vercel artifact, validates staging and promotes that same artifact.

Protect `main` by requiring a pull request, an up-to-date branch and `4 · CI quality gate`; block force pushes, deletion and unapproved bypasses. See [CI/CD pipeline](docs/ci-cd-pipeline.md) and [automated code review](docs/automated-code-review.md).

## Deployment

For Vercel, set Root Directory to `apps/web` and allow files outside it. The protected GitHub production environment requires `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Application secrets belong in Vercel, not workflow YAML. Disable duplicate native Vercel production deployment when GitHub Actions owns promotion.

Deploy `apps/matcher-api/Dockerfile` as a private service and configure the same strong `MATCHER_API_TOKEN` on both services. Production requires HTTPS unless the controlled private-HTTP Compose mode is used.

Production simulation:

```bash
yarn prod:build
yarn prod:up
yarn prod:check
yarn prod:down
```

The production Compose web service binds to `127.0.0.1:3100`; expose it publicly only through an HTTPS reverse proxy.

## Contentful workflow

Keep project IDs stable because they form public routes. Set `archived: true` to remove a project from cards, routes and matcher evidence, then publish the entry. Matcher evidence should contain a specific claim, ownership, context and source rather than only a tool keyword.

Career knowledge is indexed separately for the optional assistant. After an approved change run `yarn index:career-knowledge`. Do not run that command in untrusted pull requests because it uses privileged credentials and writes data.

## Documentation

- [Matcher evaluation](docs/matcher-evaluation.md)
- [Matcher reliability](docs/matcher-reliability.md)
- [CI/CD pipeline](docs/ci-cd-pipeline.md)
- [Automated code review](docs/automated-code-review.md)
- [Career assistant setup](docs/career-agent-setup.md)
- [Career assistant privacy](docs/career-agent-history.md)
- [Contentful tools](docs/tools-content.md)

## License

This repository contains personal portfolio content and is not licensed for redistribution. The source is available for review as part of the portfolio.
