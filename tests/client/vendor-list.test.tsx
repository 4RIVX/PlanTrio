// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VendorList } from '../../src/client/components/VendorList';
import type { Vendor } from '../../src/client/lib/workspace';

const BASE_VENDOR: Vendor = {
  id: 'vendor-base',
  name: 'Example supplier',
  category: 'venue',
  estimate: 0,
  bookingStatus: 'prospect',
  paymentStatus: 'not_due',
};

describe('vendor contact summaries', () => {
  it('shows only contact methods that are present', () => {
    render(
      <VendorList
        vendors={[
          { ...BASE_VENDOR, id: 'none', name: 'No contact' },
          { ...BASE_VENDOR, id: 'email', name: 'Email only', email: 'mail@example.test' },
          { ...BASE_VENDOR, id: 'phone', name: 'Phone only', phone: '+911234567890' },
          {
            ...BASE_VENDOR,
            id: 'all',
            name: 'All contacts',
            contactName: 'Asha',
            email: 'asha@example.test',
            phone: '+911234000000',
          },
        ]}
        onUpdate={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText('No contact')).toBeInTheDocument();
    expect(screen.getByText('mail@example.test')).toHaveAttribute(
      'href',
      'mailto:mail@example.test',
    );
    expect(screen.getByText('+911234567890')).toHaveAttribute('href', 'tel:+911234567890');
    expect(screen.getByText('Asha')).toBeInTheDocument();
    expect(screen.getByText('asha@example.test')).toBeInTheDocument();
  });
});
