# CI/CD pipeline

This document explains what each delivery control does and why it exists. The
workflow is intentionally change-aware: it runs affected checks in parallel,
collects their results in one quality gate, validates one immutable artifact on
an isolated Vercel deployment and only then promotes that artifact to
production.

```mermaid
flowchart TD
  A[Source change] --> B[Affected-system detection]
  B --> C[Web quality]
  B --> D[Matcher correctness]
  B --> E[Runtime resilience]
  B --> F[CodeQL and Trivy]
  B --> G[Container security]
  B --> H[SonarCloud]
  B --> I[Dependency review]
  C --> J{Central quality gate}
  D --> J
  E --> J
  F --> J
  G --> J
  H --> J
  I --> J
  J -->|Passed| K[Immutable Vercel artifact]
  J -->|Failed| L[Release blocked]
  K --> M[Isolated staging deployment]
  M --> N[HTTPS, API, browser and accessibility checks]
  N -->|Passed| O[Production promotion]
  N -->|Failed| L
```

## Controls and value

| Control                      | What it does                                                                                                          | Engineering value                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Change detection             | Determines which systems were changed and starts only the relevant jobs.                                              | Shortens feedback time and avoids unnecessary CI usage.                                          |
| Prettier                     | Verifies that source files use the repository's agreed formatting.                                                    | Keeps diffs readable and removes formatting discussions from reviews.                            |
| ESLint                       | Detects unsafe patterns, invalid architectural dependencies and likely programming mistakes.                          | Finds defects before they reach production and protects codebase conventions.                    |
| TypeScript                   | Verifies types and contracts between frontend modules and external boundaries.                                        | Makes refactoring safer and exposes integration mistakes during development.                     |
| Pyright                      | Typechecks production FastAPI and matcher modules.                                                                    | Finds Python contract and optional-value errors before runtime.                                  |
| Cross-runtime contract       | Validates one reviewed matcher response fixture in both Python and the TypeScript Zod schema.                         | Exposes drift between the FastAPI response and its frontend consumer.                            |
| Unit tests                   | Tests small pieces of behavior in isolation, including critical accessibility semantics.                              | Identifies regressions quickly and makes failures easier to locate.                              |
| Changed-line coverage        | Requires 80% coverage on newly changed executable lines in behavior-heavy components.                                 | Raises coverage for risky UI logic without blocking unrelated work on historical debt.           |
| Production build             | Creates the optimized Next.js application using production configuration.                                             | Proves that the reviewed source can produce a deployable application.                            |
| Python tests                 | Tests the matcher API, extraction logic, validation and failure behavior.                                             | Prevents backend changes from silently breaking existing scenarios.                              |
| Matcher evaluation           | Runs a reviewed set of Dutch and English vacancy scenarios against defined thresholds.                                | Detects measurable quality regressions that ordinary API tests cannot see.                       |
| Career Agent evaluation      | Runs versioned prompt-injection, privacy and contact-routing scenarios.                                               | Keeps deterministic safeguards measurable while provider output remains non-deterministic.       |
| Evidence accuracy            | Verifies that vacancy requirements are connected to the correct published project evidence.                           | Gives recruiters traceable evidence instead of keyword-only matches.                             |
| Unsupported-claim check      | Verifies that the matcher does not present claims without an approved source.                                         | Reduces hallucinations and prevents experience or skills from being overstated.                  |
| Docker build                 | Builds the Python service from the same reviewed source used by the workflow.                                         | Detects missing runtime dependencies and container configuration problems early.                 |
| Health check                 | Verifies that the matcher becomes reachable and ready to serve requests.                                              | Rejects containers that are running as processes but not functioning as services.                |
| Crash recovery               | Stops the matcher unexpectedly and verifies that its runtime recovers correctly.                                      | Increases resilience to temporary process failures in production.                                |
| Container scan               | Scans the built image for known high and critical vulnerabilities.                                                    | Blocks releases containing unsafe operating-system or Python dependencies.                       |
| CodeQL                       | Analyses TypeScript, JavaScript and Python data flows for vulnerable coding patterns.                                 | Finds security defects that formatting and linting cannot reliably detect.                       |
| Trivy                        | Scans dependencies, repository configuration and committed content for vulnerabilities, secrets and misconfiguration. | Prevents known vulnerable packages, leaked credentials and unsafe infrastructure settings.       |
| SonarCloud                   | Evaluates maintainability, reliability, duplication, coverage and security against a remote quality gate.             | Protects long-term readability and prevents growing technical debt from becoming invisible.      |
| Dependency review            | Reviews dependencies introduced or changed by a pull request.                                                         | Stops newly introduced high-risk packages before they enter the protected branch.                |
| actionlint, zizmor, hadolint | Validate workflow syntax, action security and Dockerfile practices.                                                   | Prevents CI and container defects from weakening the quality gate itself.                        |
| Central quality gate         | Collects all specialist results and publishes one final merge decision.                                               | Gives branch protection one trustworthy status and blocks deployment after any required failure. |
| Vercel staging               | Deploys the production artifact to an isolated URL without assigning the public domain.                               | Allows realistic validation without changing the live website.                                   |
| HTTPS and security headers   | Verifies redirects, CSP, HSTS and other browser-security policies on the staged deployment.                           | Reduces exposure to insecure transport, clickjacking and untrusted scripts.                      |
| API origin policy            | Verifies that protected APIs reject requests from untrusted websites.                                                 | Makes external abuse of the contact, assistant and matcher APIs more difficult.                  |
| Browser smoke tests          | Opens the staged deployment in Chromium and exercises critical runtime behavior.                                      | Detects browser and deployment failures that unit tests and builds cannot observe.               |
| Accessibility tests          | Runs Axe WCAG A/AA scans on critical rendered interfaces and checks dialog semantics in isolation.                    | Protects keyboard and assistive-technology usability as the interface evolves.                   |
| Production promotion         | Assigns the already tested artifact to the public production domain without rebuilding it.                            | Ensures that the released application is exactly the version that passed staging validation.     |

## Failure behavior

Required jobs report `success`, `failure`, `cancelled` or `skipped`. A failure
or cancellation blocks the central quality gate. A skipped job is accepted only
when change detection or the GitHub event proves that the check is not relevant.
SonarCloud is intentionally skipped for fork and Dependabot pull requests because
GitHub does not expose its required repository secrets to those untrusted
contexts. The remaining quality and security checks still gate those changes,
and the SonarCloud gate runs on the resulting trusted `main` revision.

After CI succeeds, deployment still has a second boundary. A failed staging
security, browser or accessibility check prevents production promotion and
leaves the existing live deployment unchanged.

## Artifact definition

The deployment artifact is the generated application package produced by the
Vercel production build. It contains the compiled server code, optimized client
assets and deployment configuration. The workflow stages and promotes this same
artifact, so production is not rebuilt after validation.
