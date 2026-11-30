// ================================================================
// CourtHub — CourtCard Component
// Used in Search results grid
// ================================================================

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { SPORT_LABELS, SPORT_EMOJIS, SPORT_COLORS, formatPrice } from '@/lib/utils';
import type { Court } from '@/types';
import styles from './customer.module.css';

interface CourtCardProps {
  court: Court;
  /** Optional stagger index for animation delay */
  index?: number;
}

export function CourtCard({ court, index = 0 }: CourtCardProps) {
  const sportLabel = SPORT_LABELS[court.sportType] ?? court.sportType;
  const sportEmoji = SPORT_EMOJIS[court.sportType] ?? '🏅';
  const sportColor = SPORT_COLORS[court.sportType] ?? 'var(--color-brand-primary)';
  const price = formatPrice(court.pricePerHour);
  const venue = court.venue;

  return (
    <Link
      href={`/courts/${court.id}`}
      className={styles.courtCard}
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      <div className={styles.courtCardImage}>
        {court.imageUrl ? (
          <Image
            src={court.imageUrl}
            alt={`${court.name} court`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className={styles.courtCardPlaceholder}>
            <span style={{ fontSize: '3rem' }}>{sportEmoji}</span>
          </div>
        )}
        <div className={styles.courtCardOverlay} />
        <span
          className={styles.courtCardBadge}
          style={{ color: sportColor }}
        >
          {sportEmoji} {sportLabel}
        </span>
      </div>

      <div className={styles.courtCardBody}>
        <h3 className={styles.courtCardName}>{court.name}</h3>

        {venue && (
          <p className={styles.courtCardVenue}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {venue.name} · {venue.city}
          </p>
        )}

        <div className={styles.courtCardFooter}>
          <span className={styles.courtCardPrice}>
            {price}<span>/hr</span>
          </span>
          <span className={styles.courtCardCta}>
            Book Now
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
