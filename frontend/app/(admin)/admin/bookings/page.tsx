// ================================================================
// CourtHub — Admin Bookings Management Page
// View ALL bookings across the platform, filter by status,
// and force-cancel any booking
// ================================================================

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRequireRole } from '@/hooks/useRequireRole';
import { adminApi } from '@/lib/api';
import { Role } from '@/types';
import type { Booking } from '@/types';
import { Spinner } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/utils';
import styles from '@/components/admin/admin.module.css';

type StatusFilter = 'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'ALL',       label: 'All' },
  { key: 'PENDING',   label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'COMPLETED', label: 'Completed' },
];

function statusBadgeClass(status: string) {
  switch (status) {
    case 'PENDING':   return styles.badgePending;
    case 'CONFIRMED': return styles.badgeConfirmed;
    case 'CANCELLED': return styles.badgeCancelled;
    case 'COMPLETED': return styles.badgeCompleted;
    default:          return styles.badge;
  }
}

export default function AdminBookingsPage() {
  const { isLoading: authLoading } = useRequireRole([Role.ADMIN]);
  const { toast } = useToast();

  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [filter, setFilter]       = useState<StatusFilter>('ALL');
  const [search, setSearch]       = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.getBookings();
      setBookings(data);
    } catch {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) fetchBookings();
  }, [authLoading, fetchBookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchStatus = filter === 'ALL' || b.status === filter;
      const q = search.toLowerCase();
      const courtName = (b.court as { name?: string })?.name?.toLowerCase() ?? '';
      const venueName = (b.court as { venue?: { name?: string } })?.venue?.name?.toLowerCase() ?? '';
      const customerName = (b.customer as { name?: string })?.name?.toLowerCase() ?? '';
      const customerEmail = (b.customer as { email?: string })?.email?.toLowerCase() ?? '';
      const bookingId = b.id.toLowerCase();

      const matchSearch =
        !q ||
        courtName.includes(q) ||
        venueName.includes(q) ||
        customerName.includes(q) ||
        customerEmail.includes(q) ||
        bookingId.includes(q);

      return matchStatus && matchSearch;
    });
  }, [bookings, filter, search]);

  const handleCancel = async (id: string) => {
    try {
      setCancelling(id);
      const { data } = await adminApi.cancelBooking(id);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: data.booking?.status ?? 'CANCELLED' } : b))
      );
      setConfirmId(null);
      toast('success', 'Booking Cancelled', `Booking #${id.slice(0, 8)} has been cancelled.`);
    } catch {
      toast('error', 'Cancellation Failed', 'Failed to cancel booking.');
    } finally {
      setCancelling(null);
    }
  };

  const confirmBooking = bookings.find((b) => b.id === confirmId);

  if (authLoading || loading) {
    return (
      <div className={styles.loadingWrap}>
        <Spinner size="lg" />
        <span>Loading bookings…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>⚠️</span>
        <p className={styles.emptyTitle}>{error}</p>
        <button onClick={fetchBookings} className={styles.btnCancel}>Retry</button>
      </div>
    );
  }

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Booking Management</h1>
        <p className={styles.pageSubtitle}>
          {bookings.length} total bookings across all venues · force-cancel any booking
        </p>
      </div>

      {/* ── Filter Tabs ──────────────────────────────────────────── */}
      <div className={styles.filterTabs}>
        {STATUS_TABS.map(({ key, label }) => (
          <button
            key={key}
            id={`booking-filter-${key.toLowerCase()}`}
            className={`${styles.filterTab} ${filter === key ? styles.filterTabActive : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
            <span style={{ marginLeft: '0.4rem', opacity: 0.7 }}>
              ({key === 'ALL' ? bookings.length : bookings.filter((b) => b.status === key).length})
            </span>
          </button>
        ))}
      </div>

      {/* ── Search Bar ───────────────────────────────────────────── */}
      <div className={styles.searchBar}>
        <input
          id="booking-search"
          type="text"
          className={styles.searchInput}
          placeholder="Search by customer, venue, court, or booking ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Table ────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📅</span>
          <p className={styles.emptyTitle}>No bookings found</p>
          <p className={styles.emptyText}>
            {filter === 'ALL' ? 'No bookings yet.' : `No ${filter.toLowerCase()} bookings.`}
          </p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Court / Venue</th>
                <th>Customer</th>
                <th>Date &amp; Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((booking) => {
                const isCancellable = booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED';
                return (
                  <tr key={booking.id}>
                    <td>
                      <span className={styles.cellMuted} style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                        #{booking.id.slice(0, 8)}
                      </span>
                    </td>
                    <td>
                      <div className={styles.cellStack}>
                        <span className={styles.cellPrimary}>
                          {(booking.court as { name?: string })?.name ?? '—'}
                        </span>
                        <span className={styles.cellMuted}>
                          {(booking.court as { venue?: { name?: string } })?.venue?.name ?? ''}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.cellStack}>
                        <span className={styles.cellPrimary}>
                          {(booking.customer as { name?: string })?.name ?? '—'}
                        </span>
                        <span className={styles.cellMuted}>
                          {(booking.customer as { email?: string })?.email ?? ''}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.cellStack}>
                        <span className={styles.cellPrimary}>
                          {new Date(booking.date).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </span>
                        <span className={styles.cellMuted}>
                          {booking.startTime} – {booking.endTime}
                        </span>
                      </div>
                    </td>
                    <td className={styles.cellPrimary}>
                      {formatPrice(Number(booking.totalPrice))}
                    </td>
                    <td>
                      <span className={`${styles.badge} ${statusBadgeClass(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionGroup}>
                        {isCancellable && (
                          <button
                            id={`cancel-booking-${booking.id}`}
                            className={styles.btnIconWarning}
                            title="Force-cancel booking"
                            disabled={cancelling === booking.id}
                            onClick={() => setConfirmId(booking.id)}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Cancel Confirm Modal ─────────────────────────────────── */}
      {confirmId && confirmBooking && (
        <div className={styles.confirmOverlay} onClick={() => setConfirmId(null)}>
          <div className={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <span className={styles.confirmIcon}>⚠️</span>
            <h2 className={styles.confirmTitle}>Force-Cancel Booking?</h2>
            <p className={styles.confirmText}>
              This will cancel booking <strong>#{confirmBooking.id.slice(0, 8)}</strong> and
              trigger a refund on any associated payment. This action cannot be undone.
            </p>
            <div className={styles.confirmActions}>
              <button
                className={styles.btnCancel}
                onClick={() => setConfirmId(null)}
                disabled={!!cancelling}
              >
                Keep Booking
              </button>
              <button
                className={styles.btnDanger}
                onClick={() => handleCancel(confirmId)}
                disabled={!!cancelling}
              >
                {cancelling === confirmId ? <Spinner size="sm" /> : '✕'} Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
