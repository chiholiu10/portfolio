# Automated code review

Pull requests use three complementary review layers. They intentionally have
different responsibilities so the same formatting or lint issue is not
reported by multiple tools.

| Layer          | Scope                                       | Responsibility                                                                                              |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| CodeRabbit     | Pull-request diff across the monorepo       | Broad correctness, frontend and Next.js behavior, cross-file contracts, architecture and security reasoning |
| Sourcery       | Changed Python files in `apps/matcher-api/` | Additional FastAPI and Python-specific review against the rules in `apps/matcher-api/SOURCERY.md`           |
| GitHub Actions | Deterministic repository checks             | Prettier, ESLint, TypeScript, Ruff, tests, matcher evaluation, builds and security scanners                 |

## CodeRabbit

CodeRabbit is installed as a GitHub App and configured through
`.coderabbit.yaml`. Automatic incremental reviews are enabled for non-draft
pull requests. The instructions in `.coderabbit/instructions/` narrow feedback
for the frontend and backend without duplicating formatter or linter output.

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

## Shared exclusions

Configure the following Sourcery Path Filters in **Code reviews → Repo
settings → portfolio → General**. They mirror CodeRabbit's exclusions:

```text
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
yarn.lock
package-lock.json
pnpm-lock.yaml
apps/matcher-api/requirements*.txt
```

Sourcery automatically skips lockfiles and generated files, but keeping these
filters explicit makes the review boundary auditable and consistent with
CodeRabbit. Path filters exclude matching files from the reviewed diff; they do
not remove those files from CI, builds or security scans.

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
