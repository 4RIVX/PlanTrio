// The public landing page and the event workspace's plan, tracking and reference pages.
//  The browser shows one per path, and the server answers each of them with the same HTML shell,
// so a reload or a shared link on any page works. Anything else is a real 404.
export const PAGE_PATHS = [
  '/',
  '/dashboard',
  '/planner',
  '/plan',
  '/schedule',
  '/checklist',
  '/budget',
  '/vendors',
  '/reviews',
  '/reports',
  '/settings',
  '/how-it-works',
  '/guide',
  '/faq',
] as const;
export type PagePath = (typeof PAGE_PATHS)[number];

/** The page path for a URL path, ignoring one trailing slash; null when it is not a page. */
export function pagePathOf(urlPath: string): PagePath | null {
  const trimmed = urlPath.length > 1 && urlPath.endsWith('/') ? urlPath.slice(0, -1) : urlPath;
  return PAGE_PATHS.find((path) => path === trimmed) ?? null;
}
