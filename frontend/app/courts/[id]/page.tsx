// ================================================================
// CourtHub — Court Detail Page
// Image hero, court info, SlotPicker, Checkout CTA
// ================================================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { courtsApi, reviewsApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { SPORT_LABELS, SPORT_EMOJIS, SPORT_COLORS, formatPrice, formatTime, formatDate } from '@/lib/utils';
import { SlotPicker } from '@/components/customer/SlotPicker';
import type { SlotSelection } from '@/components/customer/SlotPicker';
import type { Court, CourtReviewsResponse } from '@/types';
import styles from './court.module.css';

export default function CourtDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courtId = params.id as string;
  const { user } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [court, setCourt] = useState<Court | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selection, setSelection] = useState<SlotSelection | null>(null);

  // Reviews state
  const [reviewsData, setReviewsData] = useState<CourtReviewsResponse | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // ── Fetch court data & reviews ────────────────────────────────
  const fetchReviews = useCallback(() => {
    if (!courtId) return;
    reviewsApi
      .getByCourt(courtId)
      .then(({ data }) => setReviewsData(data))
      .catch(() => {});
  }, [courtId]);

  useEffect(() => {
    if (!courtId) return;
    setLoading(true);
    courtsApi
      .getOne(courtId)
      .then(({ data }) => {
        setCourt(data);
        fetchReviews();
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [courtId, fetchReviews]);

  // ── Submit Review ─────────────────────────────────────────────
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewsApi.create(courtId, {
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });
      toastSuccess('Review submitted! ⭐');
      setReviewComment('');
      fetchReviews();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit review';
      toastError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await reviewsApi.delete(reviewId);
      toastSuccess('Review deleted');
      fetchReviews();
    } catch {
      toastError('Failed to delete review');
    }
  };

  // ── Proceed to checkout ───────────────────────────────────────

  const handleCheckout = () => {
    if (!selection || !court) return;
    const params = new URLSearchParams({
      courtId: court.id,
      courtName: court.name,
      venueName: court.venue?.name ?? '',
      city: court.venue?.city ?? '',
      sport: court.sportType,
      date: selection.date,
      startTime: selection.startTime,
      endTime: selection.endTime,
      totalPrice: String(selection.totalPrice),
      durationHours: String(selection.durationHours),
    });
    router.push(`/checkout?${params.toString()}`);
  };

  // ── Loading State ─────────────────────────────────────────────

  if (loading) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.heroBgSkeleton} />
        <div className={`container ${styles.loadingContent}`}>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonText} />
          <div className={styles.skeletonText} style={{ width: '60%' }} />
        </div>
      </div>
    );
  }

  if (error || !court) {
    return (
      <div className={styles.errorPage}>
        <div className={styles.errorIcon}>😕</div>
        <h1 className={styles.errorTitle}>Court not found</h1>
        <p className={styles.errorDesc}>This court may have been removed or the link is invalid.</p>
        <button className={styles.errorBtn} onClick={() => router.push('/search')}>
          Back to Search
        </button>
      </div>
    );
  }

  const sportLabel = SPORT_LABELS[court.sportType] ?? court.sportType;
  const sportEmoji = SPORT_EMOJIS[court.sportType] ?? '🏅';
  const sportColor = SPORT_COLORS[court.sportType] ?? 'var(--color-brand-primary)';
  const venue = court.venue;

  return (
    <div className={styles.courtPage}>
      {/* ═══════════════════════════════════════════════════════════
          HERO — Full-width court image with venue name overlay
          ═══════════════════════════════════════════════════════════ */}
      <div className={styles.courtHero}>
        {court.imageUrl ? (
          <Image
            src={court.imageUrl}
            alt={`${court.name} court`}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div className={styles.courtHeroPlaceholder}>
            <span>{sportEmoji}</span>
          </div>
        )}
        <div className={styles.courtHeroOverlay} />

        {/* Breadcrumb + sport badge */}
        <div className={`container ${styles.courtHeroContent}`}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <button className={styles.breadcrumbLink} onClick={() => router.push('/search')}>
              ← Search
            </button>
            <span className={styles.breadcrumbSep}>/</span>
            <span>{court.name}</span>
          </nav>

          <div className={styles.heroMeta}>
            <span
              className={styles.heroBadge}
              style={{ color: sportColor, borderColor: `${sportColor}44` }}
            >
              {sportEmoji} {sportLabel}
            </span>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          MAIN LAYOUT — 2-col on desktop
          ═══════════════════════════════════════════════════════════ */}
      <div className={`container ${styles.courtLayout}`}>

        {/* ── Left Column: Court Info + SlotPicker ── */}
        <div className={styles.courtMain}>

          {/* Court identity */}
          <div className={styles.courtInfo}>
            <h1 className={styles.courtName}>{court.name}</h1>

            {venue && (
              <div className={styles.courtVenueRow}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span className={styles.courtVenueName}>{venue.name}</span>
                <span className={styles.courtVenueCity}>· {venue.city}</span>
              </div>
            )}

            {venue?.address && (
              <p className={styles.courtAddress}>{venue.address}</p>
            )}

            <div className={styles.courtMetaRow}>
              <div className={styles.courtMetaItem}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Open: {formatTime(court.openingTime)} – {formatTime(court.closingTime)}</span>
              </div>
              <div className={styles.courtMetaItem}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" x2="12" y1="1" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                <span className={styles.courtPriceInline}>{formatPrice(court.pricePerHour)} / hour</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <hr className={styles.divider} />

          {/* Slot Picker */}
          <div className={styles.slotSection}>
            <h2 className={styles.slotSectionTitle}>Select Date & Time</h2>
            <p className={styles.slotSectionDesc}>
              Click a slot to select it. Click a second slot to select a range of hours.
            </p>
            <SlotPicker
              courtId={court.id}
              openingTime={court.openingTime}
              closingTime={court.closingTime}
              pricePerHour={court.pricePerHour}
              onSelectionChange={setSelection}
            />
          </div>

          {/* Divider */}
          <hr className={styles.divider} />

          {/* Reviews & Ratings Section */}
          <section className={styles.reviewsSection}>
            <div className={styles.reviewsHeader}>
              <h2 className={styles.reviewsTitle}>Ratings & Reviews</h2>
              <div className={styles.reviewsStats}>
                <span className={styles.ratingBig}>
                  ⭐ {reviewsData ? reviewsData.averageRating : 0}
                </span>
                <span className={styles.reviewsCountText}>
                  ({reviewsData?.totalReviews ?? 0}{' '}
                  {reviewsData?.totalReviews === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>

            {/* Write a review card */}
            <div className={styles.reviewFormCard}>
              <h3 className={styles.reviewFormTitle}>Leave a Review</h3>
              <form onSubmit={handleReviewSubmit}>
                <div className={styles.starPickerRow}>
                  <span className={styles.starPickerLabel}>Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={styles.starBtn}
                      onClick={() => setReviewRating(star)}
                    >
                      {star <= reviewRating ? '⭐' : '☆'}
                    </button>
                  ))}
                </div>

                <div style={{ marginTop: '0.75rem' }}>
                  <textarea
                    className={styles.reviewTextarea}
                    placeholder="Share your experience (lighting, court quality, amenities)..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    maxLength={500}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.75rem',
                  }}
                >
                  <p className={styles.reviewNotice}>
                    Verified booking required to leave a review.
                  </p>
                  <button
                    type="submit"
                    className={styles.submitReviewBtn}
                    disabled={submittingReview}
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </div>
              </form>
            </div>

            {/* Reviews list */}
            {reviewsData && reviewsData.reviews.length > 0 ? (
              <div className={styles.reviewList}>
                {reviewsData.reviews.map((r) => (
                  <div key={r.id} className={styles.reviewCard}>
                    <div className={styles.reviewCardHeader}>
                      <div className={styles.reviewerMeta}>
                        <div className={styles.reviewerAvatar}>
                          {(r.customer?.name ?? 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.reviewerName}>
                            {r.customer?.name ?? 'Player'}
                          </div>
                          <div className={styles.reviewDate}>
                            {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                        }}
                      >
                        <div>{'⭐'.repeat(r.rating)}</div>
                        {(user?.id === r.customerId ||
                          user?.role === 'ADMIN') && (
                          <button
                            type="button"
                            className={styles.deleteReviewBtn}
                            onClick={() => handleDeleteReview(r.id)}
                            title="Delete review"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {r.comment && (
                      <p className={styles.reviewComment}>{r.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noReviews}>
                No reviews yet. Be the first verified player to review this court!
              </div>
            )}
          </section>
        </div>

        {/* ── Right Column: Booking Panel (desktop sticky) ── */}
        <aside className={styles.bookingPanel}>
          <div className={styles.bookingPanelCard}>
            <div className={styles.panelPrice}>
              {formatPrice(court.pricePerHour)}
              <span className={styles.panelPriceUnit}> / hour</span>
            </div>

            {selection ? (
              <div className={styles.panelSelection}>
                <div className={styles.panelSelectionRow}>
                  <span className={styles.panelSelectionLabel}>Date</span>
                  <span className={styles.panelSelectionValue}>{formatDate(selection.date)}</span>
                </div>
                <div className={styles.panelSelectionRow}>
                  <span className={styles.panelSelectionLabel}>Time</span>
                  <span className={styles.panelSelectionValue}>
                    {formatTime(selection.startTime)} → {formatTime(selection.endTime)}
                  </span>
                </div>
                <div className={styles.panelSelectionRow}>
                  <span className={styles.panelSelectionLabel}>Duration</span>
                  <span className={styles.panelSelectionValue}>{selection.durationHours} hr{selection.durationHours > 1 ? 's' : ''}</span>
                </div>
                <hr className={styles.divider} />
                <div className={styles.panelTotalRow}>
                  <span>Total</span>
                  <span className={styles.panelTotal}>{formatPrice(selection.totalPrice)}</span>
                </div>
              </div>
            ) : (
              <p className={styles.panelHint}>
                ← Select a date and time slot to see your booking summary.
              </p>
            )}

            <button
              id="proceed-checkout-btn"
              className={styles.checkoutBtn}
              onClick={handleCheckout}
              disabled={!selection}
            >
              {selection ? 'Proceed to Checkout' : 'Select a Time Slot'}
              {selection && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* ── Mobile Sticky Bottom Bar ── */}
      <div className={styles.mobileBar}>
        <div className={styles.mobileBarInfo}>
          {selection ? (
            <>
              <span className={styles.mobileBarTime}>
                {formatTime(selection.startTime)} → {formatTime(selection.endTime)}
              </span>
              <span className={styles.mobileBarPrice}>{formatPrice(selection.totalPrice)}</span>
            </>
          ) : (
            <span className={styles.mobileBarHint}>Select a time slot above</span>
          )}
        </div>
        <button
          className={styles.mobileBarBtn}
          onClick={handleCheckout}
          disabled={!selection}
        >
          {selection ? 'Book Now' : 'Select Slot'}
        </button>
      </div>
    </div>
  );
}
