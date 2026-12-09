# PlanTrio Transformation Plan

## Purpose and guardrails

Transform PlanTrio from a single-plan generator into a distinctive, browser-local event-operations workspace while preserving its three-agent planning workflow, security model, and every existing evaluation gate. This plan records the repository audit before application implementation; the worktree's pre-existing README, LICENSE, and `.idea/` changes are not to be discarded or overwritten.

The transformation must not weaken Code Quality, Security, Efficiency, Testing, Accessibility, or Problem Statement Alignment. Existing thresholds, CI jobs, protections, tests, and problem-statement behavior remain in force. New features require tests and must work within the project's no-account, stateless-server, Render free-tier constraints.

## Repository audit

### Architecture and current behavior

- **Client:** React 19 and strict TypeScript under `src/client/`; a small History API router, page configuration, shared shell, hooks, reusable form/plan components, CSS design tokens, and self-hosted font assets. Current pages are the landing page, planner, one saved plan, workflow guide, budget guide, and FAQ.
- **Server:** Hono on Node.js under `src/server/`; `POST /api/plan` validates a Zod request and streams agent events with SSE. `GET /api/health` reports service health and AI configuration. The server also serves the production client.
- **Shared contracts:** `src/shared/` defines request, plan, agent-event, route, date, limits, and event-profile contracts used on both client and server.
- **Agent workflow:** `src/server/features/agents/orchestrator.ts` calls Mastermind to frame deliverables, Workhorse to draft schedule/budget/checklist, and Devil's Advocate to review. Blocking findings are sent back for at most two rounds; the deterministic engine repairs remaining rule failures. Gemini is optional, with a rules implementation and per-call fallback. The UI receives the ordered activity stream and a final plan/ledger.
- **Planning engine:** `src/server/features/plan/` applies deterministic schedule, budget, and checklist checks and repairs. Budget allocation reconciles to the requested amount; model outputs are schema-validated.
- **Persistence and integrations:** There is no database, account/authentication system, or vendor API. The last plan and checked-task indexes are schema-validated in browser `localStorage`; a bounded in-memory server cache retains up to 200 generated results for up to one hour. Gemini is the only external service and is accessed server-side through `GEMINI_API_KEY`.
- **Existing user functionality:** event brief validation and examples; streamed agent turns; schedule, budget, checklist, risks and findings; review verdict and repair ledger; checklist completion persistence; text/calendar export and print; deterministic operation when Gemini is unavailable.
- **Deployment:** multi-stage Node 22 Dockerfile, non-root runtime, Render Blueprint configured for the `free` plan on branch `main`, `/api/health` check, and an unsynced secret `GEMINI_API_KEY`. The service is stateless; free-tier spin-down and cold starts are documented.

### Evaluation parameters and current quality gates

| Parameter                   | Existing evidence and gates to preserve                                                                                                                                                                                                                                                                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code Quality                | Strict typed ESLint, zero warnings, Prettier, strict TypeScript for client/server/E2E, Knip dead-code checks; documented function/file complexity and size limits. CI runs all checks.                                                                                                                                                         |
| Security                    | Production dependency audit in CI, CodeQL on pushes/PRs and weekly, same-origin checks, strict CSP/security headers, server-only secrets, input/body validation, rate limiting, bounded model deadline/cache, safe errors and non-root container. Existing protections and tests remain.                                                       |
| Efficiency                  | Bounded agent calls/review rounds, deterministic calculations, request rate limit, bounded LRU cache, SSE progress, small self-hosted client, and capped in-memory rate-limit buckets. No unnecessary dependency or unbounded work is planned.                                                                                                 |
| Testing                     | Vitest coverage thresholds are 95% lines/functions/statements and 90% branches; CI also runs production build and Playwright E2E. `e2e/planner.spec.ts` covers desktop and Pixel 7, axe checks, keyboard behavior, CSP, responsive overflow, persistence, exports, API refusal, and routing. No tests or thresholds may be removed or relaxed. |
| Accessibility               | WCAG 2.2 AA target with axe in E2E, semantic landmarks/headings, skip link, focus management, labeled validation, live progress, contrast, reduced-motion support, keyboard access, touch targets, responsive reflow, and print behavior. New workflows must retain equivalent support.                                                        |
| Problem Statement Alignment | The required event type/date/budget/guest brief and all three agent roles, schedule, budget split, checklist, review, and correction loop are implemented and mapped to tests in `PROBLEM_ALIGNMENT.md`. These behaviors remain central and testable.                                                                                          |

The repository documents baseline coverage and test counts in `CODE_QUALITY.md` and `TESTING.md`; those are recorded claims, not freshly measured in this audit. Actual verification is currently blocked locally: Node is `20.20.0` versus the required `>=22.0.0`, and `node_modules` is absent. CI uses Node 22. No tests or builds have been run as part of this audit.

## Product and implementation plan

### Product boundary and UX direction

Build an original PlanTrio information architecture around an event command centre rather than a single generated-plan page. Use a dark-navy/electric-violet identity with bright, readable planning surfaces, a distinct landing page and responsive workspace shell, clear event status, and consistent interaction patterns. Keep assets and fonts self-hosted and preserve the strict same-origin CSP; do not introduce inline styles/scripts or third-party runtime requests.

The app remains accountless and browser-local unless a separately approved persistence architecture is introduced. Vendor contacts, actual spending, event plans, and checklist state must be validated and stored locally, with an explicit local-data/privacy explanation and a way to remove saved workspace data. Do not describe assignment as real-time multi-user collaboration, imply vendor booking/payment processing, or claim server-side durable history.

### Phases and acceptance checks

1. **Repository audit and plan — this document.** Record the existing architecture, features, all six evaluation parameters and current quality gates, constraints, and proposed sequence before application changes.
2. **Design system and UI/UX.** Replace the existing visual hierarchy and navigation with a coherent PlanTrio landing page and responsive operations shell. Redesign event creation, plan overview, agent activity, schedule, budget, checklist, review, reports/history, and settings views. Keep existing labels, validation, focus behavior, exports, reduced-motion behavior, and strict CSP functional; update route/component/E2E assertions for intentional UI changes.
3. **Event Command Centre and event lifecycle.** Evolve validated browser storage from one last plan to a bounded, versioned collection of event workspaces with a safe migration path for the existing saved plan. Build dashboard metrics from real stored plans and tasks: progress, upcoming deadlines, planned budget use, and completed tasks. Keep calculations deterministic, event-scoped, bounded, and testable.
4. **Operations features.** Add an accessible event timeline with deadline/conflict indicators and direct, keyboard-accessible task scheduling controls; add checklist assignment, priority, due-date, and completion management; track planned versus organiser-entered actual spend and cost per guest; add a validated vendor directory with contact, estimate, booking, and payment status fields; and provide a per-event review centre/history based on actual agent findings and revisions. Use native controls and existing dependencies where practical; any drag interaction must have a keyboard/touch alternative and deterministic conflict checks. Do not invent vendor data or portray estimates as quotes.
5. **Agent collaboration and review experience.** Preserve and expose the existing Mastermind → Workhorse → Devil's Advocate SSE activity and bounded correction loop in the redesigned workspace. Associate generated outputs and real review-ledger history with the correct local event. Add or update unit/integration tests for streamed turns, review/correction behavior, stored history, and local event isolation; modify server behavior only where a validated contract change is necessary.
6. **Security, accessibility, performance, and documentation.** Review every new local-data schema and form; maintain secret boundaries, headers, CSP, body/rate limits, cache bounds, and honest privacy disclosures. Validate keyboard/screen-reader operation, color contrast, reduced motion, narrow screens, and print; avoid external requests and monitor bundle size. Update README and the six evaluation documents to describe only implemented behavior and its evidence, without weakening standards.
7. **Full verification and deployment readiness.** Run the relevant tests plus the unchanged format, lint, typecheck, dead-code, coverage, audit, production-build, and browser E2E gates; fix regressions rather than bypassing checks. Confirm Render remains Docker/free-tier/`main` with `/api/health` and server-side secret configuration. Do not claim a live deployment unless one is actually created and verified.

After each implementation phase, run its focused tests and the configured lint, type, and production-build checks when a supported Node 22+ runtime and dependencies are available. At completion, run the full project gates and E2E suite. Keep all work on `main`; do not commit, push, or trigger deployment without explicit authorization.

## Phase completion record

- **Phase 1 — Audit and plan:** complete before application changes; this file records the architecture, six evaluation parameters and current gates.
- **Phase 2 — Design system and UI:** complete; PlanTrio has a distinct dark-navy/violet landing experience, responsive operations shell, grouped navigation and typed direct routes.
- **Phase 3 — Command centre and event lifecycle:** complete; a validated, versioned browser store supports up to 20 event workspaces, migrates the former saved plan, and drives the event library and dashboard metrics.
- **Phase 4 — Operations features:** complete; schedule editing/conflict checks, planned-versus-actual budget, task ownership/priority/dates, vendor status tracking, reports and a local-data settings page are functional.
- **Phase 5 — Agent review experience:** complete; existing Mastermind → Workhorse → Devil's Advocate streaming and bounded correction behavior remain intact; saved findings and review snapshots are exposed per event.
- **Phase 6 — Safeguards and documentation:** complete; local schemas, storage caps, explicit privacy messaging, keyboard alternatives, responsive states and project documentation are updated without relaxing existing checks.
- **Phase 7 — Verification and deployment readiness:** `npm run verify` passes; all 40 Playwright runs and the production dependency audit pass. Render remains configured for Docker/free/`main` with `/api/health` and a server-side Gemini secret.

No live Render service was created or deployed: connecting the Blueprint and setting the secret still require access to the Render account. No commit, push or deployment was performed.

## Known constraints and decisions to revisit only with evidence

- The current model and event profiles are India/rupee-oriented and events are single-day. Preserve those assumptions in the interface unless the shared request contract and planning engine are deliberately extended and tested.
- `localStorage` is per browser and has a finite quota; new event/vendor/history storage must be size-bounded, schema-validated, resilient to malformed or unavailable storage, and must not imply cross-device sync.
- Existing timeline data is a single-day run of show and checklist dates are relative due-days-before values. Any rescheduling UI must respect this model, report conflicts, and offer an accessible alternative to drag-and-drop.
- Free Render instances can sleep and have ephemeral storage. Durable shared collaboration would require a separately designed database/authentication service and is not included in this transformation by default.
- Local checks are pending until Node.js 22+ and project dependencies are available; all pass/fail results must be reported from actual command output.
