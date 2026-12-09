import { BUDGET_CATEGORY_LABELS } from '../../shared/catalog/categories';
import type { Vendor } from '../lib/workspace';
import { rupees } from '../lib/format';

const BOOKING_STATUSES: readonly { value: Vendor['bookingStatus']; label: string }[] = [
  { value: 'prospect', label: 'Prospect' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'booked', label: 'Booked' },
  { value: 'declined', label: 'Declined' },
];

const PAYMENT_STATUSES: readonly { value: Vendor['paymentStatus']; label: string }[] = [
  { value: 'not_due', label: 'Not due' },
  { value: 'deposit_paid', label: 'Deposit paid' },
  { value: 'paid', label: 'Paid' },
];

interface Props {
  readonly vendors: readonly Vendor[];
  readonly onUpdate: (
    id: string,
    patch: Partial<Pick<Vendor, 'bookingStatus' | 'paymentStatus'>>,
  ) => void;
  readonly onRemove: (id: string) => void;
}

type VendorCardProps = Pick<Props, 'onUpdate' | 'onRemove'> & { readonly vendor: Vendor };

function VendorStatuses({
  vendor,
  onUpdate,
}: Pick<Props, 'onUpdate'> & { readonly vendor: Vendor }): React.JSX.Element {
  return (
    <div className="vendor-card__statuses">
      <label>
        Booking status
        <select
          value={vendor.bookingStatus}
          onChange={(event) => {
            onUpdate(vendor.id, {
              bookingStatus: event.currentTarget.value as Vendor['bookingStatus'],
            });
          }}
        >
          {BOOKING_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Payment status
        <select
          value={vendor.paymentStatus}
          onChange={(event) => {
            onUpdate(vendor.id, {
              paymentStatus: event.currentTarget.value as Vendor['paymentStatus'],
            });
          }}
        >
          {PAYMENT_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function VendorCard({ vendor, onUpdate, onRemove }: VendorCardProps): React.JSX.Element {
  return (
    <article className="vendor-card">
      <header className="vendor-card__head">
        <div>
          <p className="eyebrow">{BUDGET_CATEGORY_LABELS[vendor.category]}</p>
          <h3>{vendor.name}</h3>
        </div>
        <strong>
          {rupees(vendor.estimate)} <span>estimate</span>
        </strong>
      </header>
      {(vendor.contactName || vendor.email || vendor.phone) && (
        <div className="vendor-card__contact">
          {vendor.contactName && <p>{vendor.contactName}</p>}
          {vendor.email && <a href={`mailto:${vendor.email}`}>{vendor.email}</a>}
          {vendor.phone && <a href={`tel:${vendor.phone}`}>{vendor.phone}</a>}
        </div>
      )}
      <VendorStatuses vendor={vendor} onUpdate={onUpdate} />
      <button
        type="button"
        className="text-button"
        onClick={() => {
          onRemove(vendor.id);
        }}
      >
        Remove {vendor.name}
      </button>
    </article>
  );
}

export function VendorList({ vendors, onUpdate, onRemove }: Props): React.JSX.Element {
  return (
    <section className="vendor-panel" aria-labelledby="vendor-list-title">
      <header className="vendor-panel__head">
        <div>
          <p className="eyebrow">EVENT CONTACTS</p>
          <h2 id="vendor-list-title">Vendor list</h2>
        </div>
        <span>{String(vendors.length)} / 40</span>
      </header>
      {vendors.length > 0 ? (
        <ul className="vendor-list">
          {vendors.map((vendor) => (
            <li key={vendor.id}>
              <VendorCard vendor={vendor} onUpdate={onUpdate} onRemove={onRemove} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="vendor-list__empty">
          No vendors added yet. Start with a venue, caterer or supplier.
        </p>
      )}
    </section>
  );
}
