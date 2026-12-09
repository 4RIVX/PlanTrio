# Testing

| Layer                         | Tool                             | What it proves                                                                                                                                                                                                                                                                     |
| ----------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Engine, agents, service, HTTP | Vitest                           | Every rule in the engine, the orchestrator's catch-and-fix, never-fixed and risk-area scenarios, the cache, the deadline, the Gemini client (mocked), and the real HTTP app: streaming, 400, 403, 413, 429, 404, 500, headers and static serving                                   |
| Client                        | Vitest + Testing Library (jsdom) | Form validation and error focus, three-agent plan flow, versioned storage migration, event switching, timeline conflict and slot edits, actual spend, task ownership, vendors, review history, reports and privacy deletion                                                        |
| Whole app                     | Playwright                       | Production client and server: landing-to-planner, saved result, every direct route, sidebar navigation, reload persistence, exports, keyboard flow, axe WCAG 2.2 AA on desktop and Pixel 7, no horizontal overflow, zero CSP violations, cross-site and malformed requests refused |

- 183 unit, component and HTTP tests in 33 Vitest files; 40 Playwright runs across desktop and Pixel 7 profiles.
- Coverage thresholds in `vitest.config.ts`: statements 95%, branches 90%, functions 95% and lines 95%. Latest measured: 98.50%, 90.86%, 99.07% and 99.03%, respectively.
- A property test checks that the budget allocator and repair always produce whole rupees that add up exactly, for every event type and several budgets. It found a real rounding bug before release.
- The agents are tested without any network: the rules team and small test teams stand in for the model, and `@google/genai` is mocked.
- Run the configured quality gates with `npm run verify`, then run browser checks with `npm run build` and `npm run test:e2e`. CI runs the verification workflow on pushes.
- `npm run verify` passes, including repository-wide formatting, lint, typecheck, dead-code checks, coverage and production build.
