// ================================================================
// CourtHub — My Bookings Page
// Auth-protected: Tabs (Upcoming | Past | Cancelled) + cancel flow
// ================================================================

'use client';

import { useState, useEffect, Suspense } from 'react';

import { useSearchParams } from 'next/navigation';
import { bookingsApi } from '@/lib/api';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useToast } from '@/components/ui/Toast';
import { BookingCard } from '@/components/customer/BookingCard';
import type { Booking, BookingStatus } from '@/types';
import styles from './bookings.module.css';

// ── Tab Config ────────────────────────────────────────────────────

type Tab = 'upcoming' | 'past' | 'cancelled';


const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'upcoming', label: 'Upcoming', emoji: '📅' },
  { id: 'past', label: 'Past', emoji: '✅' },
  { id: 'cancelled', label: 'Cancelled', emoji: '❌' },
];

// ── Booking filter helpers ─────────────────────────────────────────

function filterBookings(bookings: Booking[], tab: Tab): Booking[] {
  const now = new Date();

  return bookings.filter((b) => {
    const bookingDateTime = new Date(b.date + 'T' + b.startTime);
    const isFuture = bookingDateTime >= now;

    if (tab === 'upcoming') {
      return b.status !== 'CANCELLED' && isFuture;
    }
    if (tab === 'past') {
      return b.status === 'COMPLETED' || (b.status !== 'CANCELLED' && !isFuture);
    }
    if (tab === 'cancelled') {
      return b.status === 'CANCELLED';
    }
    return true;
  });
}

// ── Empty State ───────────────────────────────────────────────────

function EmptyBookings({ tab }: { tab: Tab }) {
  const messages: Record<Tab, { icon: string; title: string; desc: string }> = {
    upcoming: {
      icon: '📅',
      title: 'No upcoming bookings',
      desc: 'You have no upcoming court sessions. Find a court and book your next game!',
    },
    past: {
      icon: '✅',
      title: 'No past bookings',
      desc: "Completed sessions will appear here once you've played.",
    },
    cancelled: {
      icon: '❌',
      title: 'No cancelled bookings',
      desc: 'Great news! You have no cancelled bookings.',
    },
  };

  const msg = messages[tab];

  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>{msg.icon}</div>
      <h3 className={styles.emptyTitle}>{msg.title}</h3>
      <p className={styles.emptyDesc}>{msg.desc}</p>
      {tab === 'upcoming' && (
        <a href="/search" className={styles.emptyLink}>
          Find a Court →
        </a>
      )}
    </div>
  );
}

// ── Cancel Confirm Modal ───────────────────────────────────────────

function CancelModal({ bookingId, onConfirm, onClose }: {
  bookingId: string;
  onConfirm: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.modalTitle}>Cancel Booking?</h3>
        <p className={styles.modalDesc}>
          Are you sure you want to cancel this booking? This action cannot be undone.
        </p>
        <div className={styles.modalActions}>
          <button className={styles.modalSecondary} onClick={onClose}>
            Keep Booking
          </button>
          <button
            id="confirm-cancel-btn"
            className={styles.modalDanger}
            onClick={() => onConfirm(bookingId)}
          >
            Cancel Booking
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────

export default function BookingsPage() {
  return (
    <Suspense fallback={<div className={styles.loadingPage}><div className={styles.spinner} /></div>}>
      <BookingsPageInner />
    </Suspense>
  );
}

function BookingsPageInner() {
  const { isLoading: authLoading, isAuthenticated } = useRequireAuth();
  const searchParams = useSearchParams();
  const { success: toastSuccess, error: toastError } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  // ── Show success toast if coming from checkout ─────────────────

  useEffect(() => {
    if (searchParams.get('success') === '1') {
      toastSuccess('Booking confirmed! See you on the court 🎉');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fetch bookings ─────────────────────────────────────────────

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await bookingsApi.getMine();
      setBookings(data);
    } catch {
      toastError('Failed to load bookings');

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // ── Cancel booking ─────────────────────────────────────────────

  const handleCancel = async (bookingId: string) => {
    try {

      await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'CANCELLED' as BookingStatus } : b
        )
      );
      toastSuccess('Booking cancelled successfully');

    } catch {
      toastError('Failed to cancel booking. Please try again.');

    } finally {
      setCancelTarget(null);
    }

  };

  // ── Tab counts ─────────────────────────────────────────────────

  const tabCounts: Record<Tab, number> = {
    upcoming: filterBookings(bookings, 'upcoming').length,
    past: filterBookings(bookings, 'past').length,
    cancelled: filterBookings(bookings, 'cancelled').length,
  };

  const visibleBookings = filterBookings(bookings, activeTab);

  // ── Auth loading ───────────────────────────────────────────────

  if (authLoading) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <div className={styles.bookingsPage}>
      <div className="container">
        {/* ── Header ── */}
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>My Bookings</h1>
          <p className={styles.pageSubtitle}>Manage your court sessions</p>
        </div>

        {/* ── Tab Bar ── */}
        <div className={styles.tabBar} role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              {tabCounts[tab.id] > 0 && (
                <span className={styles.tabCount}>{tabCounts[tab.id]}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Booking List ── */}
        <div className={styles.bookingList} role="tabpanel">
          {loading ? (
            <div className={styles.loadingList}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={styles.skeletonCard} />
              ))}
            </div>
          ) : visibleBookings.length === 0 ? (
            <EmptyBookings tab={activeTab} />
          ) : (
            visibleBookings.map((booking, i) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                index={i}
                onCancel={
                  activeTab === 'upcoming' ? (id) => setCancelTarget(id) : undefined
                }
              />
            ))
          )}
        </div>
      </div>

      {/* ── Cancel Confirm Modal ── */}
      {cancelTarget && (
        <CancelModal
          bookingId={cancelTarget}
          onConfirm={handleCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}
