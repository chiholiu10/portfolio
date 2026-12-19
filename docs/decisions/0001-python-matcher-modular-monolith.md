# ADR-0001: Package the Python matcher as a modular monolith

- Status: Accepted
- Date: 2026-12-19
- Owners: Portfolio maintainers

## Context

The vacancy matcher is a private FastAPI service with one primary use case: extract explicit vacancy requirements and rank verified portfolio evidence. It must remain available in a deterministic keyword mode when Gemini is unavailable. The original implementation used loose modules and dictionary-shaped internal values, so imports depended on the process working directory and provider concerns were visible to application orchestration.

The service is too small to justify independently deployed layers, a dependency-injection framework or a separate domain package. It does need stable imports, explicit internal contracts and a replaceable provider boundary.

## Decision

Keep the matcher as one deployable modular monolith and make `matcher_api` a real Python package.

Use the following dependency direction:

```text
server
  -> matcher
       -> extractors protocol
       -> vacancy_analysis -> taxonomy
       -> requirement_extractor -> settings, request_context, taxonomy
```

The rules are:

1. `server` owns HTTP, authentication, external request validation and serialization.
2. `matcher` owns use-case orchestration and evidence ranking.
3. Internal values crossing module boundaries use contracts from `contracts.py` instead of untyped dictionaries.
4. `matcher` depends on the `RequirementExtractor` protocol. It does not depend on Gemini-specific behavior.
5. `requirement_extractor` owns Gemini transport, parsing, retries and selection of the deterministic fallback.
6. `taxonomy` and `vacancy_analysis` remain deterministic and do not import FastAPI, settings or provider code.
7. Lower-level modules never import `server`; imports must remain acyclic. Import Linter enforces the documented boundaries in CI.
8. No dependency-injection framework is introduced. Constructor or function arguments provide the required seams.

## Alternatives considered

### Keep loose modules

Rejected because import resolution depended on the working directory and evaluation tooling modified `sys.path` at runtime.

### Fully layered or hexagonal application

Rejected for now because separate domain, application, adapter and infrastructure packages would add navigation and maintenance cost without multiple use cases or owning teams.

### Call Gemini directly from the matcher

Rejected because it couples ranking logic to a provider, makes isolated tests harder and obscures deterministic fallback behavior.

### Use Pydantic for every internal value

Rejected because runtime validation is required at the HTTP boundary, while lightweight `TypedDict` contracts are sufficient for trusted values passed within the process.

## Consequences

Positive consequences:

- imports are explicit and independent of loose top-level module names;
- Pyright can validate important internal request and result shapes;
- Gemini can be replaced by a fake or another extractor without changing ranking logic;
- deterministic analysis remains independently testable;
- deployment remains one small service.

Trade-offs:

- process-local capacity limits still multiply across replicas;
- `TypedDict` contracts provide static checking but no runtime validation;
- the provider factory still selects implementations from environment-backed settings;
- one package means module boundaries rely on review and static checks rather than network boundaries.

## Revisit when

Reconsider this decision when the matcher gains multiple independent use cases, persistent storage, background jobs, several external providers with different policies or separate owning teams. Introduce additional packages or adapters only in response to those concrete pressures.
