import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import {
  AgentFlow,
  ReviewFindings,
  ReviewHistory,
  ReviewOverview,
} from '../components/ReviewSections';
import { loadActiveWorkspace } from '../lib/storage';
import type { PagePath } from '../../shared/routes';

export function ReviewPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Agent reviews appear with your event plan."
        description="The review centre records real findings from the three-agent planning and correction loop."
        onNavigate={onNavigate}
      />
    );
  }

  const unresolved = workspace.plan.ledger.filter((finding) => finding.status === 'open').length;
  return (
    <div className="review-workspace">
      <ReviewOverview
        rounds={workspace.plan.rounds}
        unresolved={unresolved}
        onNavigate={onNavigate}
      />
      <AgentFlow />
      <ReviewFindings findings={workspace.plan.ledger} />
      <ReviewHistory entries={workspace.reviewHistory} />
    </div>
  );
}
