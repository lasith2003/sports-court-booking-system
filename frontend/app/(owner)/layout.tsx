// ================================================================
// CourtHub — Owner Dashboard Layout
// Sidebar nav + main content shell for all /owner/* pages
// ================================================================

import type { Metadata } from 'next';
import { OwnerShell } from './OwnerShell';

export const metadata: Metadata = {
  title: {
    default: 'Owner Dashboard | CourtHub',
    template: '%s | Owner — CourtHub',
  },
};

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <OwnerShell>{children}</OwnerShell>;
}
