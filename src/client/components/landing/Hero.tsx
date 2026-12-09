// The first screen: the promise, a practical entry point and a clearly labelled sample review.
import type { PagePath } from '../../../shared/routes';
import { AGENT_TITLES } from '../../config/agents';
import { DEMO_RUN } from '../../config/landing';
import { PageLink } from '../shell/PageLink';

interface Props {
  readonly onNavigate: (to: PagePath) => void;
  readonly headingRef: React.Ref<HTMLHeadingElement>;
}

function DemoPreview(): React.JSX.Element {
  return (
    <figure className="demo" aria-label="Illustrative PlanTrio command centre">
      <div className="demo__top">
        <div>
          <p className="demo__kicker">THE EVENT BRIEF</p>
          <p className="demo__heading">A celebration, well considered</p>
        </div>
        <span className="demo__badge">SAMPLE</span>
      </div>
      <div className="demo__brief">
        <p className="demo__brief-label">BIRTHDAY GATHERING</p>
        <p className="demo__event">Saturday, 18 April</p>
        <dl className="demo__facts">
          <div>
            <dt>Guests</dt>
            <dd>25</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>4 hours</dd>
          </div>
          <div>
            <dt>Budget</dt>
            <dd>₹25,000</dd>
          </div>
        </dl>
      </div>
      <div className="demo__signal" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <ol className="demo__turns" aria-label="An illustration of a run">
        {DEMO_RUN.map((turn) => (
          <li key={turn.text} className={`turn turn--${turn.agent}`}>
            <p className="turn__who">{AGENT_TITLES[turn.agent]}</p>
            <p>{turn.text}</p>
          </li>
        ))}
      </ol>
      <figcaption className="demo__caption">
        The review is illustrative, not a live planning run.
      </figcaption>
    </figure>
  );
}

export function Hero({ onNavigate, headingRef }: Props): React.JSX.Element {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="hero__eyebrow">
          <span className="hero__spark" aria-hidden="true" /> PLANTRIO / EVENT OPERATIONS
        </p>
        <h1 id="hero-title" className="hero__title" tabIndex={-1} ref={headingRef}>
          Every detail,
          <br /> <span className="hero__accent">in sync.</span>
        </h1>
        <p className="hero__lead">
          Turn the moving parts of your event into one clear operating plan. Three AI agents shape
          the schedule, make the budget add up and look for the details that are easy to miss.
        </p>
        <div className="hero__actions">
          <PageLink to="/planner" onNavigate={onNavigate} className="button">
            Start planning
          </PageLink>
          <a href="#workflow" className="button button--quiet">
            Meet your planning team
          </a>
        </div>
        <ul className="hero__points">
          <li>One brief, three perspectives</li>
          <li>Every rupee accounted for</li>
          <li>Nothing ships unchecked</li>
        </ul>
      </div>
      <DemoPreview />
    </section>
  );
}
