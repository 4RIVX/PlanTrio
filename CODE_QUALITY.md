# Code quality

How the code is kept readable, and the numbers measured on this repo at the time of writing.

## Structure

- `src/shared/` is the one contract (zod schemas, limits, catalogue, dates). Client and server both import it, so a rule cannot differ between them.
- `src/server/features/` is split by what the code is for: `agents/` (the three agents and how they collaborate), `plan/` (schedule, budget, checklist and the rules that check them), `planning/` (validation, cache and deadline in front of the orchestrator).
- `src/client/` separates `components/`, `hooks/` (state), `lib/` (pure helpers and validated browser workspace persistence), `config/`, `pages/` and `styles/`.
- The composition root is `src/server/main.ts`: it is the only place that reads the environment and decides whether the Gemini team or the rules team is used.

## Rules the tooling enforces (zero warnings allowed)

| Rule                                    | Limit                                  |
| --------------------------------------- | -------------------------------------- |
| ESLint `strictTypeChecked` plus SonarJS | no warnings                            |
| Cyclomatic complexity                   | 8 per function                         |
| Parameters                              | 3 per function                         |
| Lines per function                      | 30 (60 for React components)           |
| Lines per file                          | 200                                    |
| TypeScript                              | `strict`, no `any` leaks               |
| Dead code and unused exports (knip)     | zero                                   |
| Formatting (Prettier)                   | enforced in the pre-commit hook and CI |

## Measured

- Latest verified run: 33 Vitest files and 183 tests; coverage is 98.50% statements, 90.86% branches, 99.07% functions and 99.03% lines.
- The unchanged coverage thresholds in `vitest.config.ts` are 95% statements, 90% branches, 95% functions and 95% lines.
- Playwright ran 40 tests across desktop and Pixel 7 profiles, including direct routes, axe checks, keyboard behavior, CSP and responsive overflow.
- `npm audit --omit=dev`: 0 vulnerabilities in the verified run.
- `npm run verify` passes, including repository-wide Prettier, lint, all three TypeScript projects, Knip, coverage and production build.

## Patterns, and why

- **Port with two implementations**: `AgentTeam` (Gemini and rules). The orchestrator and tests use the port; a decorator (`withFallback`) swaps in the rules team per call and tracks who wrote the plan.
- **Pure engine**: `features/plan/` has no I/O, so every rule is a plain function with a table-driven test.
- **Contract first**: the model's JSON schema is generated from the same zod schemas that validate its answer.
- **One error type** (`AppError`) carries a safe message and a status from a named map; internals are logged, never returned.
- **Versioned local workspace**: event records and their checklist, timeline, spend, vendor and review data use bounded Zod schemas and preserve the legacy single-plan migration path.

Decisions and their alternatives are in [docs/DECISIONS.md](docs/DECISIONS.md).
