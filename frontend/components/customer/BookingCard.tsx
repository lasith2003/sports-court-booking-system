// ================================================================
// CourtHub — BookingCard Component
// Used in My Bookings page
// ================================================================

'use client';

import Image from 'next/image';
import {
  SPORT_EMOJIS,
  SPORT_LABELS,
  SPORT_COLORS,
  STATUS_LABELS,
  formatPrice,
  formatDate,
  formatTime,
  generateWhatsAppBookingShareUrl,
} from '@/lib/utils';
import type { Booking, BookingStatus } from '@/types';
import styles from './customer.module.css';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: string) => void;
  index?: number;
}

const STATUS_STYLE: Record<string, string> = {
  PENDING: styles.statusPending,
  CONFIRMED: styles.statusConfirmed,
  CANCELLED: styles.statusCancelled,
  COMPLETED: styles.statusCompleted,
};

const CANCELLABLE_STATUSES: BookingStatus[] = ['PENDING' as BookingStatus, 'CONFIRMED' as BookingStatus];

export function BookingCard({ booking, onCancel, index = 0 }: BookingCardProps) {
  const court = booking.court;
  const sportEmoji = court ? (SPORT_EMOJIS[court.sportType] ?? '🏅') : '🏅';
  const sportLabel = court ? (SPORT_LABELS[court.sportType] ?? court.sportType) : '';
  const sportColor = court ? (SPORT_COLORS[court.sportType] ?? 'var(--color-brand-primary)') : 'var(--color-brand-primary)';

  const statusLabel = STATUS_LABELS[booking.status] ?? booking.status;
  const statusClass = STATUS_STYLE[booking.status] ?? styles.statusPending;
  const isCancellable = CANCELLABLE_STATUSES.includes(booking.status) && onCancel;

  // Determine if booking is in the past
  const bookingDate = new Date(booking.date + 'T' + booking.startTime);
  const isPast = bookingDate < new Date();

  return (
    <div
      className={styles.bookingCard}
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      {/* ── Thumbnail ── */}
      <div className={styles.bookingThumb}>
        {court?.imageUrl ? (
          <Image
            src={court.imageUrl}
            alt={court.name}
            fill
            sizes="100px"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className={styles.bookingThumbPlaceholder}>
            {sportEmoji}
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div className={styles.bookingInfo}>
        <h3 className={styles.bookingCourtName}>
          {court?.name ?? 'Court'}
        </h3>

        {court?.venue && (
          <p className={styles.bookingVenue}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {court.venue.name} · {court.venue.city}
          </p>
        )}

        {/* Sport + Status badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <span
            className={styles.sportBadge}
            style={{ color: sportColor, borderColor: sportColor }}
          >
            {sportEmoji} {sportLabel}
          </span>
          <span className={`${styles.statusBadge} ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        {/* Meta info */}
        <div className={styles.bookingMeta}>
          <span className={styles.bookingMetaItem}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            {formatDate(booking.date)}
          </span>
          <span className={styles.bookingMetaItem}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
          </span>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className={styles.bookingActions}>
        <span className={styles.bookingPrice}>{formatPrice(booking.totalPrice)}</span>

        {(booking.status === 'CONFIRMED' || booking.status === 'COMPLETED') && (
          <a
            href={generateWhatsAppBookingShareUrl({
              courtName: court?.name,
              venueName: court?.venue?.name,
              city: court?.venue?.city,
              sport: court?.sportType,
              date: String(booking.date),
              startTime: booking.startTime,
              endTime: booking.endTime,
              totalPrice: booking.totalPrice,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappBtn}
            title="Share booking details with your team on WhatsApp"
          >
            💬 WhatsApp
          </a>
        )}

        {isCancellable && !isPast && (
          <button
            className={styles.cancelBtn}
            onClick={() => onCancel!(booking.id)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
