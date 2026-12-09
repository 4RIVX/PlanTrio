import { useState } from 'react';
import { BUDGET_CATEGORIES, type BudgetCategory } from '../../shared/catalog/event-profiles';
import { BUDGET_CATEGORY_LABELS } from '../../shared/catalog/categories';
import { MAX_BUDGET_INR } from '../../shared/limits';
import { VendorSchema, type Vendor } from '../lib/workspace';

interface Draft {
  readonly name: string;
  readonly category: BudgetCategory;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly estimate: string;
}

interface Props {
  readonly onAdd: (vendor: Vendor) => boolean;
}

type UpdateDraft = <K extends keyof Draft>(key: K, value: Draft[K]) => void;

const EMPTY_DRAFT: Draft = {
  name: '',
  category: 'venue',
  contactName: '',
  email: '',
  phone: '',
  estimate: '',
};

let vendorSequence = 0;

function newVendorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `vendor-${crypto.randomUUID()}`;
  }
  vendorSequence += 1;
  return `vendor-${Date.now().toString(36)}-${vendorSequence.toString(36)}`;
}

function VendorIdentityFields({
  draft,
  onUpdate,
}: {
  readonly draft: Draft;
  readonly onUpdate: UpdateDraft;
}): React.JSX.Element {
  return (
    <>
      <label>
        Vendor name
        <input
          required
          maxLength={80}
          value={draft.name}
          onChange={(event) => {
            onUpdate('name', event.currentTarget.value);
          }}
        />
      </label>
      <label>
        Category
        <select
          value={draft.category}
          onChange={(event) => {
            onUpdate('category', event.currentTarget.value as BudgetCategory);
          }}
        >
          {BUDGET_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {BUDGET_CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Estimated cost (₹)
        <input
          type="number"
          min={0}
          max={MAX_BUDGET_INR}
          step={1}
          required
          value={draft.estimate}
          onChange={(event) => {
            onUpdate('estimate', event.currentTarget.value);
          }}
        />
      </label>
    </>
  );
}

function VendorContactFields({
  draft,
  onUpdate,
}: {
  readonly draft: Draft;
  readonly onUpdate: UpdateDraft;
}): React.JSX.Element {
  return (
    <>
      <label>
        Contact person <span>(optional)</span>
        <input
          maxLength={80}
          value={draft.contactName}
          onChange={(event) => {
            onUpdate('contactName', event.currentTarget.value);
          }}
        />
      </label>
      <label>
        Email <span>(optional)</span>
        <input
          type="email"
          maxLength={254}
          value={draft.email}
          onChange={(event) => {
            onUpdate('email', event.currentTarget.value);
          }}
        />
      </label>
      <label>
        Phone <span>(optional)</span>
        <input
          type="tel"
          maxLength={30}
          value={draft.phone}
          onChange={(event) => {
            onUpdate('phone', event.currentTarget.value);
          }}
        />
      </label>
    </>
  );
}

function VendorFormActions({ message }: { readonly message: string }): React.JSX.Element {
  return (
    <div className="vendor-form__actions">
      <button type="submit" className="button">
        Add vendor
      </button>
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

export function VendorForm({ onAdd }: Props): React.JSX.Element {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [message, setMessage] = useState('');

  const update: UpdateDraft = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setMessage('');
  };

  function submit(event: React.SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!draft.estimate.trim()) {
      setMessage('Add a vendor estimate, or enter 0 if no estimate is available.');
      return;
    }
    const parsed = VendorSchema.safeParse({
      ...draft,
      id: newVendorId(),
      contactName: draft.contactName.trim() || undefined,
      email: draft.email.trim() || undefined,
      phone: draft.phone.trim() || undefined,
      estimate: Number(draft.estimate),
      bookingStatus: 'prospect',
      paymentStatus: 'not_due',
    });
    if (!parsed.success) {
      setMessage('Check the vendor name, contact details and whole-number estimate.');
      return;
    }
    if (!onAdd(parsed.data)) {
      setMessage('The vendor could not be saved. Check the local list limit.');
      return;
    }
    setDraft(EMPTY_DRAFT);
    setMessage('Vendor saved on this device.');
  }

  return (
    <form className="vendor-form" onSubmit={submit}>
      <VendorIdentityFields draft={draft} onUpdate={update} />
      <VendorContactFields draft={draft} onUpdate={update} />
      <VendorFormActions message={message} />
    </form>
  );
}
