// ================================================================
// CourtHub — Owner Overview Dashboard
// Stats + recent bookings across all owner venues
// ================================================================

'use client';

import { useState, useEffect } from 'react';
import { useRequireRole } from '@/hooks/useRequireRole';
import { venuesApi, bookingsApi } from '@/lib/api';
import { StatCard } from '@/components/owner/StatCard';
import { OwnerScheduleCalendar } from '@/components/owner/OwnerScheduleCalendar';
import { Role } from '@/types';
import type { Venue, Booking } from '@/types';
import { formatPrice, formatDate, formatTime } from '@/lib/utils';
import styles from '@/components/owner/owner.module.css';

// ── Status badge helper ───────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    PENDING:   styles.badgePending,
    CONFIRMED: styles.badgeConfirmed,
    CANCELLED: styles.badgeCancelled,
    COMPLETED: styles.badgeCompleted,
  };
  return <span className={`${styles.badge} ${cls[status] ?? ''}`}>{status}</span>;
}

// ── Page ─────────────────────────────────────────────────────────

export default function OwnerOverviewPage() {
  const { isLoading: authLoading } = useRequireRole(Role.VENUE_OWNER);

  const [venues, setVenues]   = useState<Venue[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    const load = async () => {
      try {
        const { data: venueList } = await venuesApi.getMyVenues();
        setVenues(venueList);

        // Fetch bookings for each venue
        const allBookings: Booking[] = [];
        await Promise.all(
          venueList.map(async (v) => {
            try {
              const { data } = await bookingsApi.getByVenue(v.id);
              allBookings.push(...data);
            } catch { /* venue may have no bookings */ }
          })
        );

        // Sort by createdAt desc
        allBookings.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setBookings(allBookings);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [authLoading]);

  if (authLoading || loading) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.spinner} />
      </div>
    );
  }

  // ── Derived stats ─────────────────────────────────────────────
  const totalCourts  = venues.reduce((s, v) => s + (v.courts?.length ?? 0), 0);
  const totalRevenue = bookings
    .filter((b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
    .reduce((s, b) => s + Number(b.totalPrice), 0);
  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard Overview</h1>
        <p className={styles.pageSubtitle}>Welcome back! Here&apos;s a snapshot of your venues.</p>
      </div>

      {/* Stat Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          icon="🏢"
          label="My Venues"
          value={venues.length}
          sub="Total venues you manage"
          color="hsl(255, 85%, 65%)"
        />
        <StatCard
          icon="🏟️"
          label="Total Courts"
          value={totalCourts}
          sub="Across all venues"
          color="hsl(210, 85%, 60%)"
        />
        <StatCard
          icon="📅"
          label="Total Bookings"
          value={bookings.length}
          sub={`${pendingCount} pending`}
          color="hsl(160, 70%, 50%)"
        />
        <StatCard
          icon="💰"
          label="Total Revenue"
          value={formatPrice(totalRevenue)}
          sub="Confirmed + completed"
          color="hsl(45, 90%, 55%)"
        />
      </div>

      {/* Daily Schedule & Occupancy Calendar */}
      <OwnerScheduleCalendar venues={venues} bookings={bookings} />

      {/* Recent Bookings */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>📋 Recent Bookings</h2>
        </div>

        {bookings.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📭</div>
            <h3 className={styles.emptyTitle}>No bookings yet</h3>
            <p className={styles.emptyDesc}>Bookings will appear here once customers start reserving courts.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Court</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 10).map((b) => (
                  <tr key={b.id}>
                    <td>{b.court?.name ?? '—'}</td>
                    <td>{b.customer?.name ?? b.customerId.slice(0, 8)}</td>
                    <td>{formatDate(b.date)}</td>
                    <td>{formatTime(b.startTime)} – {formatTime(b.endTime)}</td>
                    <td>{formatPrice(Number(b.totalPrice))}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
