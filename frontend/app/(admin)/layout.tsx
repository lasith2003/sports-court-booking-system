// ================================================================
// CourtHub — Admin Dashboard Layout
// Server component: metadata + AdminShell wrapper for all /admin/* pages
// ================================================================

import type { Metadata } from 'next';
import { AdminShell } from './AdminShell';

export const metadata: Metadata = {
  title: 'Admin Panel | CourtHub',
  description: 'Platform administration — manage users, venues, bookings and monitor revenue.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
