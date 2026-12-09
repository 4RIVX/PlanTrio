import { useState } from 'react';
import { clearWorkspaceData, loadWorkspaces } from '../lib/storage';

function DataRemovalPanel({
  eventCount,
  onClear,
}: {
  readonly eventCount: number;
  readonly onClear: () => boolean;
}): React.JSX.Element {
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [message, setMessage] = useState('');

  function clearData(): void {
    if (!onClear()) {
      setMessage('Local event data could not be cleared. Check browser storage and try again.');
      return;
    }
    setConfirmClear(false);
    setCleared(true);
  }

  return (
    <section className="settings-panel settings-panel--danger" aria-labelledby="clear-data-title">
      <p className="eyebrow">LOCAL STORAGE</p>
      <h2 id="clear-data-title">Remove event data</h2>
      <p>{String(eventCount)} saved event plans will be removed from this browser.</p>
      {!confirmClear ? (
        <button
          type="button"
          className="button button--danger"
          onClick={() => {
            setConfirmClear(true);
          }}
        >
          Clear local event data
        </button>
      ) : (
        <div className="settings-confirm">
          <p>
            This cannot be undone. Confirm only if you intend to remove the saved event records from
            this browser.
          </p>
          <button type="button" className="button button--danger" onClick={clearData}>
            Confirm delete all event data
          </button>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => {
              setConfirmClear(false);
            }}
          >
            Keep my data
          </button>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {cleared && <p role="status">Local event data cleared from this browser.</p>}
    </section>
  );
}

export function SettingsPage(): React.JSX.Element {
  const events = loadWorkspaces();
  return (
    <div className="settings-workspace">
      <section className="settings-panel" aria-labelledby="privacy-title">
        <p className="eyebrow">YOUR DATA</p>
        <h2 id="privacy-title">Private to this browser</h2>
        <p>
          PlanTrio stores event plans, checklist progress, schedule edits, vendor contact details,
          actual spend and review history in this browser&apos;s local storage. This accountless
          workspace does not sync across devices or share owner labels with other people.
        </p>
        <p>
          The planning request is sent to the PlanTrio server to create a plan; the server may
          temporarily cache generated results in memory. Vendor contacts and your later local edits
          are not sent to that server. Avoid storing information you do not want on this device, and
          use the clear action below when you are finished.
        </p>
      </section>
      <DataRemovalPanel eventCount={events.length} onClear={clearWorkspaceData} />
    </div>
  );
}
