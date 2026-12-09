# Efficiency

- **Few model calls, in the right order.** A plan is one Mastermind call, three Workhorse calls and one Devil's Advocate call. A revision round adds only the deliverables that were sent back. The engine does all arithmetic and clock checks, so no model call is spent on them. Models are `gemini-3.1-flash-lite` first, with thinking set to minimal and temperature 0.3.
- **Bounded.** A model call times out at 20 s, a whole model run at 75 s, after which the rules team finishes the plan. A client request times out at 100 s. Revision rounds are capped at 2.
- **Cached.** Finished plans are kept in an LRU cache (200 plans, one hour), keyed by a hash of the request and today's date, so a repeat costs nothing.
- **Streamed.** Turns reach the screen as the agents finish, so the first result shows in a few seconds instead of after the whole run.
- **Measured client.** The verified production build emits a 392.71 kB JavaScript bundle (117.62 kB gzip) and 41.92 kB CSS (8.97 kB gzip), plus self-hosted font subsets. It makes no third-party runtime requests; hashed assets use a one-year immutable cache.
- **Cheap to host.** The Render service is stateless and runs one instance by default; the Node process holds only the cache and rate-limit buckets, which are both size-capped.
- **Rate limiter memory** is bounded (10,000 buckets) so a flood of addresses cannot grow it without limit.
- **Bounded browser workspaces**: up to 20 events and 2 MB per stored value; each run-of-show is capped at 100 entries. Conflict checks are pairwise and therefore bounded to at most 4,950 comparisons per timeline.
