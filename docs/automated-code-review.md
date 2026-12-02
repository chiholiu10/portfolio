# Automated code review

Pull requests use three complementary review layers. They intentionally have
different responsibilities so the same formatting or lint issue is not
reported by multiple tools.

| Layer          | Scope                                       | Responsibility                                                                                              |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| CodeRabbit     | Pull-request diff across the monorepo       | Broad correctness, frontend and Next.js behavior, cross-file contracts, architecture and security reasoning |
| Sourcery       | Changed Python files in `apps/matcher-api/` | Additional FastAPI and Python-specific review against the rules in `apps/matcher-api/SOURCERY.md`           |
| GitHub Actions | Deterministic repository checks             | Prettier, ESLint, TypeScript, Pyright, Ruff, contract/evaluation tests, builds and security scanners        |

## CodeRabbit

CodeRabbit is installed as a GitHub App and configured through
`.coderabbit.yaml`. Automatic incremental reviews are enabled for non-draft
pull requests. The instructions in `.coderabbit/instructions/` narrow feedback
for the frontend, backend and Supabase SQL without duplicating formatter or
linter output. Database review covers RLS, grants, safe migrations and data
retention; migrations are deliberately not excluded from CodeRabbit.

CodeRabbit's built-in ESLint, Stylelint, Ruff, Pylint and Flake8 integrations
are disabled. The repository's pinned CI versions remain the single source of
truth for deterministic linting.

## Sourcery

Sourcery is installed as a GitHub App. A review runs against the pull-request
diff after a push; no extra GitHub Actions step or repository token is needed.
The repository-specific dashboard settings should be:

- Use Organization Settings: off.
- Enable Sourcery on pull requests: on.
- Review profile: Quiet.
- Enable AI review comments: on.
- Pull request summary: off.
- Review guide: off.
- Tips and commands: off.
- Review draft pull requests: off.
- Base branches: `^main$`.

Sourcery reads `apps/matcher-api/SOURCERY.md` from the pull request's base
revision. That file applies only inside the matcher API and keeps its feedback
focused on event-loop safety, sensitive data, API contracts and production
boundaries.

## Sourcery scope and shared exclusions

Configure the following Sourcery Path Filters in **Code reviews → Repo
settings → portfolio → General**. Sourcery Path Filters are exclusions, so the
non-Python repository areas must be listed explicitly to keep its reviews
focused on `apps/matcher-api/**/*.py`:

```text
.coderabbit/**
.github/**
apps/web/**
docs/**
evaluation/**
packages/**
scripts/**
supabase/**
tests/**
AGENTS.md
README.md
commitlint.config.js
declarations.d.ts
docker-compose*.yml
eslint.config.mjs
global.d.ts
package.json
playwright.config.mjs
sonar-project.properties
vercel.json
yarn.lock
**/node_modules/**
**/.next/**
**/.venv/**
**/__pycache__/**
**/generated/**
**/fixtures/**
**/migrations/**
coverage/**
playwright-report/**
test-results/**
evaluation/results/**
package-lock.json
pnpm-lock.yaml
apps/matcher-api/*.md
apps/matcher-api/*.json
apps/matcher-api/*.toml
apps/matcher-api/requirements*.in
apps/matcher-api/requirements*.txt
```

The remaining reviewable files are Python sources inside `apps/matcher-api/`.
Sourcery automatically skips lockfiles and generated files, but keeping these
filters explicit makes the boundary auditable. Path filters exclude matching
files from the reviewed diff; they do not remove those files from CI, builds or
security scans.

## Triage

1. Treat a failing deterministic CI check as authoritative and fix it first.
2. Confirm that an AI-review finding was introduced by the current diff.
3. Prefer findings about correctness, security, contracts or maintainability
   over subjective rewrites.
4. Fix a valid finding and add a regression test when practical.
5. Resolve incorrect or duplicate feedback with a short reason so future
   reviewers understand the decision.

CodeRabbit and Sourcery are advisory reviewers. They do not replace the central
CI quality gate, and their absence or temporary rate limits must not silently
weaken the deterministic checks required before deployment.

## Deterministic review safeguards

- ESLint blocks browser-facing code from importing credential-bearing or
  server-only modules and continues to enforce atomic component boundaries.
- Pyright typechecks production Python while Ruff remains responsible for
  Python style and formatting.
- A shared JSON fixture must be accepted by both the FastAPI response test and
  the TypeScript Zod schema, exposing cross-runtime contract drift.
- Career Agent safety and contact routing run against a versioned evaluation
  set. The matcher keeps its separate Dutch and English quality evaluation.
- Changed executable lines in behavior-heavy components require at least 80%
  line coverage without making historical component debt block unrelated work.
- actionlint, zizmor and hadolint validate workflows, action security and
  Dockerfiles. Change detection also publishes a low, medium or high risk level.

## Failed-CI repair agent

After a same-repository CI run fails, `.github/workflows/ci-repair.yml` creates
one deduplicated issue for the failed commit and assigns it to the repository's
`CI Repair Agent`. GitHub Copilot works in its isolated cloud environment and
may open a draft pull request against the failed branch. The agent must prove a
repository defect, add a regression test where appropriate and preserve every
existing quality and security threshold. It cannot merge or deploy.

The dispatcher never checks out or executes the failed branch with privileged
credentials. This avoids turning the privileged `workflow_run` event into a
code-execution path. Repair branches starting with `copilot/` are excluded to
prevent recursive repair loops.

Automation requires a repository secret named `COPILOT_AGENT_TOKEN`. It must be
a fine-grained user token from an account with Copilot cloud agent access and
read/write access to Actions, Contents, Issues and Pull requests for this
repository. GitHub's regular workflow token cannot assign Copilot because the
agent API requires a user-to-server token.
