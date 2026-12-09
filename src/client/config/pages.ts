// What each page is called in the sidebar, in the tab title and in its own heading.
import type { PagePath } from '../../shared/routes';

export interface PageInfo {
  readonly label: string;
  readonly title: string;
  readonly lead: string;
}

export const PAGES: Readonly<Record<PagePath, PageInfo>> = {
  '/': {
    label: 'Home',
    title: 'PlanTrio — event operations, in sync',
    lead: 'A clear plan for the day, the budget and every moving part.',
  },
  '/dashboard': {
    label: 'Command centre',
    title: 'Your event command centre',
    lead: 'See what is on track, what is next and what needs your attention.',
  },
  '/planner': {
    label: 'Planner',
    title: 'Plan an event',
    lead: 'Tell the team about your event. A Mastermind plans it, a Workhorse builds it, and a Devil’s Advocate sends the work back until it holds up.',
  },
  '/plan': {
    label: 'Event plan',
    title: 'Event plan & review',
    lead: 'Your schedule, spend plan, checklist and the review behind them.',
  },
  '/schedule': {
    label: 'Timeline',
    title: 'Smart event timeline',
    lead: 'Refine the run of show, catch overlaps and keep each time slot in order.',
  },
  '/checklist': {
    label: 'Checklist',
    title: 'Collaborative checklist',
    lead: 'Assign owners, priorities and due dates; track every task to completion.',
  },
  '/budget': {
    label: 'Budget',
    title: 'Budget intelligence',
    lead: 'Compare the agent plan with actual spending and cost per guest.',
  },
  '/vendors': {
    label: 'Vendors',
    title: 'Vendor directory',
    lead: 'Keep event contacts, estimates and booking/payment status together.',
  },
  '/reviews': {
    label: 'AI review',
    title: 'AI review centre',
    lead: 'Understand what the planning team flagged and the decisions it recorded.',
  },
  '/reports': {
    label: 'Reports',
    title: 'Event report',
    lead: 'Review progress, spend, vendor commitments and agent findings.',
  },
  '/settings': {
    label: 'Settings',
    title: 'Workspace settings',
    lead: 'Manage what this browser keeps and remove your local event data.',
  },
  '/how-it-works': {
    label: 'How it works',
    title: 'How the team works',
    lead: 'Three agents, one engine, and a rule that nothing ships until it has been argued with.',
  },
  '/guide': {
    label: 'Budget guide',
    title: 'Budget and checklist guide',
    lead: 'The guideline numbers the team checks every plan against, for each kind of event.',
  },
  '/faq': {
    label: 'Questions',
    title: 'Questions, answered',
    lead: 'What organisers ask before they trust a plan.',
  },
};

/** Planning and event-management pages shown before the reference guides in the sidebar. */
export const WORKSPACE_NAV: readonly PagePath[] = [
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
];

/** Reference pages shown separately from the active event tools. */
export const REFERENCE_NAV: readonly PagePath[] = ['/how-it-works', '/guide', '/faq'];

/** The app pages in sidebar order; the public landing page at '/' has its own header. */
export const APP_NAV: readonly PagePath[] = [...WORKSPACE_NAV, ...REFERENCE_NAV];

export const NOT_FOUND: PageInfo = {
  label: 'Not found',
  title: 'Page not found',
  lead: 'There is no page at this address.',
};
