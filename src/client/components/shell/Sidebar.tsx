// The workspace navigation: event operations first, reference pages second.
import type { PagePath } from '../../../shared/routes';
import { PAGES, REFERENCE_NAV, WORKSPACE_NAV } from '../../config/pages';
import { PageLink } from './PageLink';

interface Props {
  readonly page: PagePath | null;
  readonly onNavigate: (to: PagePath) => void;
  /** A plan is saved in this browser, so the event-plan link can be marked. */
  readonly hasPlan: boolean;
}

export function Sidebar({ page, onNavigate, hasPlan }: Props): React.JSX.Element {
  return (
    <aside className="side no-print">
      <PageLink to="/" onNavigate={onNavigate} className="side__brand">
        <span className="brand__mark" aria-hidden="true">
          P
        </span>
        <span>PlanTrio</span>
      </PageLink>
      <p className="side__tag">EVENT OPERATIONS</p>
      <nav aria-label="Workspace">
        <p className="side__group">PLAN &amp; TRACK</p>
        <ul className="side__nav">
          {WORKSPACE_NAV.map((path) => (
            <li key={path}>
              <PageLink to={path} onNavigate={onNavigate} current={page === path}>
                {PAGES[path].label}
                {path === '/plan' && hasPlan && <span className="side__badge">saved</span>}
              </PageLink>
            </li>
          ))}
        </ul>
        <p className="side__group">GUIDES</p>
        <ul className="side__nav">
          {REFERENCE_NAV.map((path) => (
            <li key={path}>
              <PageLink to={path} onNavigate={onNavigate} current={page === path}>
                {PAGES[path].label}
              </PageLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="side__foot">
        <p>
          Your workspace stays on this device. Generated plans may be cached briefly to avoid repeat
          AI calls.
        </p>
        <a href="https://github.com/4RIVX/PlanTrio">Project on GitHub</a>
      </div>
    </aside>
  );
}
