// ================================================================
// CourtHub — AdminShell (Client Component)
// Renders Sidebar + main content for all /admin/* pages
// Protected by ADMIN role guard
// ================================================================

'use client';

import { LayoutGrid, Users, Building2, CalendarDays } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import type { SidebarGroup } from '@/components/layout/Sidebar';
import { useRequireRole } from '@/hooks/useRequireRole';
import { Role } from '@/types';
import { Spinner } from '@/components/ui';
import styles from '@/components/admin/admin.module.css';

const ADMIN_NAV: SidebarGroup[] = [
  {
    title: 'Admin Panel',
    items: [
      {
        href: '/admin',
        label: 'Overview',
        icon: <LayoutGrid size={18} />,
      },
    ],
  },
  {
    title: 'Manage',
    items: [
      {
        href: '/admin/users',
        label: 'Users',
        icon: <Users size={18} />,
      },
      {
        href: '/admin/venues',
        label: 'Venues',
        icon: <Building2 size={18} />,
      },
      {
        href: '/admin/bookings',
        label: 'Bookings',
        icon: <CalendarDays size={18} />,
      },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { isLoading } = useRequireRole([Role.ADMIN]);

  if (isLoading) {
    return (
      <div className={styles.loadingWrap} style={{ minHeight: '100vh' }}>
        <Spinner size="lg" />
        <span>Loading admin panel…</span>
      </div>
    );
  }

  return (
    <div className={styles.dashboardShell}>
      <Sidebar groups={ADMIN_NAV} headerTitle="Admin Panel" />
      <div className={styles.dashboardMain}>
        {children}
      </div>
    </div>
  );
}

