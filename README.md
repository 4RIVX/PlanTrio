# PlanTrio — Event plans built to hold up

PlanTrio turns an event brief into a working event-operations space: a reviewed schedule, reconciled rupee budget, owner-ready checklist, vendor tracker and report. Three planning agents draft and challenge the plan; the organiser then tracks real progress in a distinct event command centre.

**Chosen vertical:** event planning for organisers in India—college fests, workshops, birthdays, corporate events and social gatherings. The planner works in Indian rupees and Asia/Kolkata time.

## The planning desk

Enter an event type, date, budget and guest count, with an optional start time and notes. PlanTrio returns:

- **A run of show** from setup through wrap-up, with meals and breaks.
- **A complete budget split** with amounts that reconcile to the entered budget exactly.
- **An actionable checklist** with due dates, owners and event-specific topics.
- **A review ledger** showing issues caught, who fixed them and any remaining advice.

Copy the result, download schedule slots and checklist deadlines as an `.ics` calendar, or print it. No account is needed. Event plans, schedule edits, task assignments, actual spend, vendor contacts and review history are stored in this browser—not synced with other people or devices.

## Event operations after planning

- **Command centre and event library:** track checklist progress, upcoming deadlines, budget status and up to 20 saved event plans. A versioned storage migration preserves an existing saved plan.
- **Timeline:** edit run-of-show times, detect overlaps and swap slots by dragging. Direct time fields and keyboard move buttons provide alternatives to dragging.
- **Budget intelligence:** compare planned categories with organiser-entered actuals, remaining/over-budget amounts and actual cost per guest. Estimates are planning values, not quotes.
- **Checklist:** update local owner labels, priorities and due dates; mark tasks complete and see overdue warnings. Owner labels do not sync to collaborators.
- **Vendor directory:** keep contact details, estimates, booking status and payment status with the event. Vendor contacts remain in browser storage and are not sent to the planning API.
- **Review centre and reports:** inspect Devil's Advocate findings, why each matters, suggested next steps and up to 20 saved review snapshots; print an event progress and budget report.
- **Settings:** see what is stored locally and clear all saved event data with a confirmation step.

## How the team makes a plan

1. **Mastermind** turns the brief into three deliverable-focused steps and assigns each a focus suited to the event.
2. **Workhorse** builds the schedule, budget and checklist from the organiser's details.
3. **Devil's Advocate** reviews risks and applies deterministic checks for arithmetic, timing, safety and checklist coverage.
4. Blocking findings are sent back to Workhorse for up to two revisions. Any blocking rule issue that remains is repaired by the planning engine before a plan can be marked ready.
5. The result is schema-validated and streamed to the browser with the review ledger and verdict.

Gemini provides the agent reasoning when `GEMINI_API_KEY` is configured. If it is unavailable, the deterministic rules team uses the same three roles; the result is labelled `rules` or `mixed`, never presented as model-written.

### Why the checks are separate

Language models are useful for event-specific judgement, but should not be trusted with exact arithmetic or hard scheduling rules. PlanTrio keeps those responsibilities in a deterministic engine: it checks that budget totals match, required categories and catering floors are respected, schedule slots do not overlap, long events include breaks, and essential checklist topics are present. Model output is validated before it reaches the screen.

## Built for practical use

- **India-first defaults:** whole rupees, Indian time, and event-type budget/catering guidance. These are planning assumptions, not vendor quotes.
- **Reviewable output:** the verdict distinguishes a checked plan from one with advice to review; the ledger makes revisions visible.
- **Safe fallback:** planning remains available without a Gemini key, with honest labels identifying the rules-based path.
- **Privacy by design:** no accounts or durable server-side plan storage; a bounded in-memory cache may retain generated results for up to one hour. Plans and vendor contacts stay in browser storage (maximum 20 event workspaces and 2 MB per stored value); do not enter sensitive personal data. Organiser notes are treated as data, not prompt instructions.
- **Useful hand-off:** browser-saved checklist progress, copy, calendar export and print layout.

## Technical overview

```text
Event brief → shared schema validation → Mastermind → Workhorse → Devil's Advocate
                                                           ↑         │
                                        blocking findings ─┘         │
                                        (up to 2 revisions)          ↓
                         deterministic repair → validated plan + review ledger
                                              → server-sent events → browser
```

- **Client:** React and TypeScript, with the PlanTrio landing page, command centre, event library, planner, editable timeline, budget intelligence, checklist, vendors, AI review centre, reports, privacy settings and reference guides.
- **Server:** Hono on Node.js. `POST /api/plan` streams agent turns as server-sent events; `GET /api/health` is used for health checks. The service also serves the built client.
- **Shared contract:** Zod schemas, request limits, date helpers and event profiles are shared across client and server.
- **Efficiency:** repeated briefs use a bounded in-memory cache (up to 200 results for one hour); the API rate limit and model deadline are bounded as well.
- **Exports and storage:** `.ics` calendar, text copy and print; a bounded, Zod-validated browser workspace keeps up to 20 event plans and their operation data. The existing single-plan key is migrated when the workspace collection is first loaded.

Important implementation areas: `src/server/features/agents/` coordinates the agent teams; `src/server/features/plan/` builds and checks deliverables; `src/shared/` defines the common contract and event assumptions; `src/client/components/` contains the planning and review experience.

## Assumptions and limits

- Events are single-day events in India. Timeline edits use the same local `HH:MM` schedule model and reject overlaps; checklist due dates cannot be later than the event date. Supported amounts range from ₹1,000 to ₹10,00,00,000; guest counts range from 1 to 5,000; events can be up to 730 days ahead.
- Budget shares, catering floors and event lengths in `src/shared/catalog/event-profiles.ts` are sensible starting points, not quotations. The organiser should adapt them to actual venue and vendor costs.
- A safety task is required from 30 guests. Events of four hours or more need a meal or break. Briefs made fewer than seven days before the event are flagged as rushed.
- PlanTrio does not contact vendors, reserve venues or replace the organiser's judgement. Review the plan before acting on it.

## Run locally

Requirements: Node.js 22 or newer and npm. Install dependencies once:

```bash
npm ci
```

Start the API in one terminal:

```bash
npm run dev:server
```

Start the client in a second terminal:

```bash
npm run dev
```

Set `GEMINI_API_KEY` in the server environment to use Gemini; without it, the rules team is used. See [.env.example](.env.example) for available settings.

## Quality and evaluation

| Evaluation area   | Evidence                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Problem alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) maps each requirement to implementation and tests.                        |
| Code quality      | [CODE_QUALITY.md](CODE_QUALITY.md) and [docs/DECISIONS.md](docs/DECISIONS.md) describe structure and design decisions. |
| Security          | [SECURITY.md](SECURITY.md) covers validation, rate limits, prompt handling and secrets.                                |
| Efficiency        | [EFFICIENCY.md](EFFICIENCY.md) documents caching, streaming and bounded resources.                                     |
| Testing           | [TESTING.md](TESTING.md) describes unit, component and browser coverage.                                               |
| Accessibility     | [ACCESSIBILITY.md](ACCESSIBILITY.md) documents keyboard, screen-reader and contrast considerations.                    |

Run the full verification suite with `npm run verify`. For browser tests, run `npm run build` followed by `npm run test:e2e`. The current verified run has 183 Vitest tests at 98.50% statements, 90.86% branches, 99.07% functions and 99.03% lines, plus 40 Playwright runs across desktop and Pixel 7 profiles.

## Deploy on Render

The repository includes a Render Blueprint in `render.yaml` configured for Render's free web-service plan. Create a Blueprint from the repository; Render builds the root `Dockerfile` and checks `GET /api/health`. Set `GEMINI_API_KEY` as a secret environment variable in the Render dashboard to enable Gemini. Do not commit the key or put it in `render.yaml`. Render provides `PORT`; a persistent disk is not needed because saved plans stay in the visitor's browser. Free web services spin down after 15 minutes without inbound traffic, so the first request after inactivity can take longer while the service starts again.

