// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VendorForm } from '../../src/client/components/VendorForm';
import type { Vendor } from '../../src/client/lib/workspace';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('vendor form validation', () => {
  it('requires an estimate before submitting', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn<(vendor: Vendor) => boolean>(() => true);
    render(<VendorForm onAdd={onAdd} />);
    await user.type(screen.getByRole('textbox', { name: 'Vendor name' }), 'Harbor Hall');
    const form = screen.getByRole('button', { name: 'Add vendor' }).closest('form');
    if (!form) throw new Error('Expected the vendor form');
    fireEvent.submit(form);

    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Add a vendor estimate');
  });

  it('uses the bounded local ID fallback and omits blank optional contact fields', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn<(vendor: Vendor) => boolean>(() => true);
    vi.stubGlobal('crypto', { getRandomValues: (value: Uint8Array): Uint8Array => value.fill(7) });
    render(<VendorForm onAdd={onAdd} />);
    await user.type(screen.getByRole('textbox', { name: 'Vendor name' }), 'Harbor Hall');
    await user.type(screen.getByRole('spinbutton', { name: 'Estimated cost (₹)' }), '1200');
    const form = screen.getByRole('button', { name: 'Add vendor' }).closest('form');
    if (!form) throw new Error('Expected the vendor form');
    fireEvent.submit(form);

    const savedVendor = onAdd.mock.calls[0]?.[0];
    if (!savedVendor) throw new Error('Expected the valid vendor to be submitted');
    expect(savedVendor.id).toMatch(/^vendor-[a-z0-9]+-[a-z0-9]+$/);
    expect(savedVendor.name).toBe('Harbor Hall');
    expect(savedVendor.email).toBeUndefined();
    expect(screen.getByRole('status')).toHaveTextContent('Vendor saved on this device.');
  });

  it('reports a full event vendor list when the save callback rejects a valid vendor', async () => {
    const user = userEvent.setup();
    render(<VendorForm onAdd={() => false} />);
    await user.type(screen.getByRole('textbox', { name: 'Vendor name' }), 'Harbor Hall');
    await user.type(screen.getByRole('spinbutton', { name: 'Estimated cost (₹)' }), '1200');
    const form = screen.getByRole('button', { name: 'Add vendor' }).closest('form');
    if (!form) throw new Error('Expected the vendor form');
    fireEvent.submit(form);

    expect(screen.getByRole('status')).toHaveTextContent('local list limit');
  });
});
