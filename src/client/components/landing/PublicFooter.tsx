// The public footer: the other pages, the privacy promise and the project repository.
import type { PagePath } from '../../../shared/routes';
import { APP_NAV, PAGES } from '../../config/pages';
import { PageLink } from '../shell/PageLink';

export function PublicFooter({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <footer className="pub__foot">
      <div className="pub__wrap pub__footin">
        <div>
          <p className="pub__brand">
            <span className="brand__mark" aria-hidden="true">
              P
            </span>
            <span>PlanTrio</span>
          </p>
          <p>
            Saved plans stay in this browser; recent results may be cached in server memory for up
            to an hour.
          </p>
        </div>
        <nav aria-label="More pages">
          <ul className="pub__links">
            {APP_NAV.map((path) => (
              <li key={path}>
                <PageLink to={path} onNavigate={onNavigate}>
                  {PAGES[path].label}
                </PageLink>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          PlanTrio helps organisers turn an event brief into a practical plan.{' '}
          <a href="https://github.com/4RIVX/PlanTrio">Project on GitHub</a>
        </p>
      </div>
    </footer>
  );
}
