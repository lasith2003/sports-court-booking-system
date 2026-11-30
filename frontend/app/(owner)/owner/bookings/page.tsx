// ================================================================
// CourtHub — Owner Bookings Page
// View and manage bookings across all owner venues
// ================================================================

'use client';

import { useState, useEffect } from 'react';
import { useRequireRole } from '@/hooks/useRequireRole';
import { useToast } from '@/components/ui/Toast';
import { venuesApi, bookingsApi } from '@/lib/api';
import { Role, BookingStatus } from '@/types';
import type { Booking } from '@/types';
import { formatPrice, formatDate, formatTime } from '@/lib/utils';
import styles from '@/components/owner/owner.module.css';

// ── Tab config ────────────────────────────────────────────────────

type FilterTab = 'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

const TABS: { id: FilterTab; label: string; emoji: string }[] = [
  { id: 'ALL',       label: 'All',       emoji: '📋' },
  { id: 'PENDING',   label: 'Pending',   emoji: '⏳' },
  { id: 'CONFIRMED', label: 'Confirmed', emoji: '✅' },
  { id: 'CANCELLED', label: 'Cancelled', emoji: '❌' },
  { id: 'COMPLETED', label: 'Completed', emoji: '🏁' },
];

// ── Status badge ──────────────────────────────────────────────────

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

export default function OwnerBookingsPage() {
  const { isLoading: authLoading } = useRequireRole(Role.VENUE_OWNER);
  const { success, error } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');

  // ── Fetch all bookings across owner's venues ──────────────────

  useEffect(() => {
    if (authLoading) return;

    const load = async () => {
      try {
        const { data: venues } = await venuesApi.getMyVenues();

        const all: Booking[] = [];
        await Promise.all(
          venues.map(async (v) => {
            try {
              const { data } = await bookingsApi.getByVenue(v.id);
              all.push(...data);
            } catch { /* venue may have no bookings */ }
          })
        );

        all.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setBookings(all);
      } catch {
        error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  // ── Confirm booking ───────────────────────────────────────────

  const handleConfirm = async (bookingId: string) => {
    try {
      await bookingsApi.confirm(bookingId);
      setBookings((prev) =>
        prev.map((b) => b.id === bookingId ? { ...b, status: 'CONFIRMED' as BookingStatus } : b)
      );
      success('Booking confirmed!');
    } catch {
      error('Failed to confirm booking');
    }
  };

  // ── Cancel booking ────────────────────────────────────────────

  const handleCancel = async (bookingId: string) => {
    try {
      await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) => b.id === bookingId ? { ...b, status: 'CANCELLED' as BookingStatus } : b)
      );
      success('Booking cancelled');
    } catch {
      error('Failed to cancel booking');
    }
  };

  // ── Filter ────────────────────────────────────────────────────

  const filtered = activeTab === 'ALL'
    ? bookings
    : bookings.filter((b) => b.status === activeTab);

  const tabCount = (tab: FilterTab) =>
    tab === 'ALL' ? bookings.length : bookings.filter((b) => b.status === tab).length;

  // ── Render ────────────────────────────────────────────────────

  if (authLoading || loading) {
    return <div className={styles.loadingPage}><div className={styles.spinner} /></div>;
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Bookings</h1>
        <p className={styles.pageSubtitle}>Manage bookings across all your venues.</p>
      </div>

      {/* Tabs */}
      <div className={styles.tabBar} role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            id={`tab-bookings-${tab.id.toLowerCase()}`}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
            <span className={styles.tabCount}>{tabCount(tab.id)}</span>
          </button>
        ))}
      </div>

      {/* Bookings Table */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📭</div>
          <h3 className={styles.emptyTitle}>No bookings found</h3>
          <p className={styles.emptyDesc}>No bookings match the selected filter.</p>
        </div>
      ) : (
        <div className={styles.sectionCard}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Court</th>
                  <th>Venue</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>{b.court?.name ?? '—'}</td>
                    <td>{b.court?.venue?.name ?? '—'}</td>
                    <td>{b.customer?.name ?? b.customerId.slice(0, 8) + '...'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(b.date)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatTime(b.startTime)} – {formatTime(b.endTime)}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatPrice(Number(b.totalPrice))}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      <div className={styles.tableActions}>
                        {b.status === 'PENDING' && (
                          <>
                            <button
                              id={`confirm-booking-${b.id}`}
                              className={styles.btnPrimary}
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                              onClick={() => handleConfirm(b.id)}
                            >
                              ✓ Confirm
                            </button>
                            <button
                              id={`cancel-booking-${b.id}`}
                              className={styles.btnDanger}
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                              onClick={() => handleCancel(b.id)}
                            >
                              ✕ Cancel
                            </button>
                          </>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            id={`cancel-booking-${b.id}`}
                            className={styles.btnDanger}
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                            onClick={() => handleCancel(b.id)}
                          >
                            ✕ Cancel
                          </button>
                        )}
                        {(b.status === 'CANCELLED' || b.status === 'COMPLETED') && (
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
