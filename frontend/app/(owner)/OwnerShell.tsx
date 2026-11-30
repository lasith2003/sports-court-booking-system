// ================================================================
// CourtHub — OwnerShell (Client Component)
// Renders Sidebar + main content for all /owner/* pages
// ================================================================

'use client';

import { LayoutGrid, Building2, CalendarDays } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import type { SidebarGroup } from '@/components/layout/Sidebar';
import styles from '@/components/owner/owner.module.css';

const OWNER_NAV: SidebarGroup[] = [
  {
    title: 'Dashboard',
    items: [
      {
        href: '/owner',
        label: 'Overview',
        icon: <LayoutGrid size={18} />,
      },
    ],
  },
  {
    title: 'Management',
    items: [
      {
        href: '/owner/venues',
        label: 'My Venues',
        icon: <Building2 size={18} />,
      },
      {
        href: '/owner/bookings',
        label: 'Bookings',
        icon: <CalendarDays size={18} />,
      },
    ],
  },
];

export function OwnerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.dashboardShell}>
      <Sidebar groups={OWNER_NAV} headerTitle="CourtHub" />
      <div className={styles.dashboardMain}>
        {children}
      </div>
    </div>
  );
}
