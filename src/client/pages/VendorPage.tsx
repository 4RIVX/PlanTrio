import { WorkspaceEmptyState } from '../components/WorkspaceEmptyState';
import { VendorForm } from '../components/VendorForm';
import { VendorList } from '../components/VendorList';
import { loadActiveWorkspace, updateWorkspace } from '../lib/storage';
import type { Vendor } from '../lib/workspace';
import type { PagePath } from '../../shared/routes';

export function VendorPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  const workspace = loadActiveWorkspace();
  if (!workspace) {
    return (
      <WorkspaceEmptyState
        title="Build your vendor list as you plan."
        description="Add real contacts, estimates and booking status to an event stored on this device."
        onNavigate={onNavigate}
      />
    );
  }
  const active = workspace;

  function updateVendor(
    id: string,
    patch: Partial<Pick<Vendor, 'bookingStatus' | 'paymentStatus'>>,
  ): void {
    const vendors = active.vendors.map((vendor) =>
      vendor.id === id ? { ...vendor, ...patch } : vendor,
    );
    updateWorkspace(active.id, { vendors });
  }

  function removeVendor(id: string): void {
    updateWorkspace(active.id, {
      vendors: active.vendors.filter((vendor) => vendor.id !== id),
    });
  }

  function addVendor(vendor: Vendor): boolean {
    return updateWorkspace(active.id, { vendors: [...active.vendors, vendor] });
  }

  return (
    <div className="vendor-workspace">
      <section className="vendor-privacy" aria-label="Vendor information storage">
        Vendor contacts are kept only in this browser; they are not sent to PlanTrio&apos;s server.
      </section>
      <div className="vendor-workspace__grid">
        <section className="vendor-panel" aria-labelledby="vendor-form-title">
          <p className="eyebrow">KEEP THE DETAILS CLOSE</p>
          <h2 id="vendor-form-title">Add a vendor</h2>
          <VendorForm onAdd={addVendor} />
        </section>
        <VendorList vendors={active.vendors} onUpdate={updateVendor} onRemove={removeVendor} />
      </div>
    </div>
  );
}
