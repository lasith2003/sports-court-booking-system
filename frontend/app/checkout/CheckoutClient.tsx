// ================================================================
// CourtHub — CheckoutClient (Client Component)
// Booking summary + Payment method selection + API calls
// ================================================================

'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { bookingsApi, paymentsApi } from '@/lib/api';
import { SPORT_LABELS, SPORT_EMOJIS, formatPrice, formatDate, formatTime, getDurationHours } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import styles from './checkout.module.css';

// ── Payment Methods ───────────────────────────────────────────────

const PAYMENT_METHODS = [
  {
    id: 'CASH',
    label: 'Cash on Arrival',
    desc: 'Pay at the venue when you arrive.',
    icon: '💵',
  },
  {
    id: 'CARD',
    label: 'Credit / Debit Card',
    desc: 'Simulated secure card payment.',
    icon: '💳',
  },
  {
    id: 'TRANSFER',
    label: 'Online Bank Transfer',
    desc: 'Pay via online banking.',
    icon: '📱',
  },
];

// ── Main Component ───────────────────────────────────────────────

export default function CheckoutClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  // ── Read booking data from URL params ─────────────────────────

  const courtId = searchParams.get('courtId') ?? '';
  const courtName = searchParams.get('courtName') ?? 'Court';
  const venueName = searchParams.get('venueName') ?? '';
  const city = searchParams.get('city') ?? '';
  const sport = searchParams.get('sport') ?? '';
  const date = searchParams.get('date') ?? '';
  const startTime = searchParams.get('startTime') ?? '';
  const endTime = searchParams.get('endTime') ?? '';
  const totalPrice = parseFloat(searchParams.get('totalPrice') ?? '0');
  const durationHours = parseFloat(searchParams.get('durationHours') ?? '1');
  const pricePerHour = totalPrice / durationHours;

  // ── State ──────────────────────────────────────────────────────

  const [selectedMethod, setSelectedMethod] = useState<string>('CASH');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Auth Guard ─────────────────────────────────────────────────

  useEffect(() => {
    if (!authLoading && !user) {
      const currentUrl = window.location.pathname + window.location.search;
      router.push(`/login?next=${encodeURIComponent(currentUrl)}`);
    }
  }, [authLoading, user, router]);

  // ── Validate required params ───────────────────────────────────

  const isValidParams = courtId && date && startTime && endTime && totalPrice > 0;

  // ── Submit booking ─────────────────────────────────────────────

  const handleConfirm = async () => {
    if (!agreedToTerms || !isValidParams || submitting) return;

    setSubmitting(true);
    try {
      // 1. Create booking
      const { data: booking } = await bookingsApi.create({
        courtId,
        date,
        startTime,
        endTime,
      });

      // 2. Confirm payment
      await paymentsApi.confirm(booking.id, selectedMethod);

      toastSuccess('Booking confirmed! 🎉');
      router.push('/bookings?success=1');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      const errorMessage = Array.isArray(msg) ? msg[0] : msg ?? 'Booking failed. Please try again.';
      toastError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading Auth ───────────────────────────────────────────────

  if (authLoading || !user) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.spinner} />
        <p>Verifying your session...</p>
      </div>
    );
  }

  // ── Invalid Params ─────────────────────────────────────────────

  if (!isValidParams) {
    return (
      <div className={styles.errorPage}>
        <div className={styles.errorIcon}>⚠️</div>
        <h1 className={styles.errorTitle}>Invalid checkout data</h1>
        <p className={styles.errorDesc}>Please go back to the court page and select a time slot again.</p>
        <button className={styles.errorBtn} onClick={() => router.push('/search')}>
          Back to Search
        </button>
      </div>
    );
  }

  const sportLabel = SPORT_LABELS[sport] ?? sport;
  const sportEmoji = SPORT_EMOJIS[sport] ?? '🏅';

  return (
    <div className={styles.checkoutPage}>
      <div className="container">
        <div className={styles.checkoutHeader}>
          <button className={styles.backBtn} onClick={() => router.back()}>
            ← Back
          </button>
          <h1 className={styles.checkoutTitle}>Confirm Booking</h1>
        </div>

        <div className={styles.checkoutLayout}>
          {/* ── Left: Booking Summary + Payment ── */}
          <div className={styles.checkoutMain}>

            {/* Booking Summary Card */}
            <section className={styles.summaryCard}>
              <h2 className={styles.sectionTitle}>Booking Summary</h2>

              <div className={styles.summaryCourtInfo}>
                <span className={styles.summaryEmoji}>{sportEmoji}</span>
                <div>
                  <h3 className={styles.summaryCourtName}>{courtName}</h3>
                  {venueName && (
                    <p className={styles.summaryVenue}>{venueName}{city ? ` · ${city}` : ''}</p>
                  )}
                  <span className={styles.summarySportBadge}>
                    {sportEmoji} {sportLabel}
                  </span>
                </div>
              </div>

              <hr className={styles.divider} />

              <div className={styles.summaryDetails}>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Date</span>
                  <span className={styles.summaryValue}>{formatDate(date)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Time</span>
                  <span className={styles.summaryValue}>
                    {formatTime(startTime)} → {formatTime(endTime)}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Duration</span>
                  <span className={styles.summaryValue}>
                    {durationHours} hr{durationHours > 1 ? 's' : ''}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Rate</span>
                  <span className={styles.summaryValue}>{formatPrice(pricePerHour)} / hr</span>
                </div>

                <hr className={styles.divider} />

                <div className={styles.summaryTotal}>
                  <span>Total Amount</span>
                  <span className={styles.summaryTotalPrice}>{formatPrice(totalPrice)}</span>
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className={styles.paymentCard}>
              <h2 className={styles.sectionTitle}>Payment Method</h2>
              <div className={styles.paymentMethods}>
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    id={`payment-method-${method.id.toLowerCase()}`}
                    className={`${styles.paymentMethod} ${selectedMethod === method.id ? styles.paymentMethodActive : ''}`}
                    onClick={() => setSelectedMethod(method.id)}
                  >
                    <span className={styles.paymentMethodIcon}>{method.icon}</span>
                    <div className={styles.paymentMethodInfo}>
                      <span className={styles.paymentMethodLabel}>{method.label}</span>
                      <span className={styles.paymentMethodDesc}>{method.desc}</span>
                    </div>
                    <span className={styles.paymentMethodCheck}>
                      {selectedMethod === method.id ? '✓' : ''}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Terms + Confirm */}
            <div className={styles.confirmSection}>
              <label className={styles.termsLabel} htmlFor="agree-terms">
                <input
                  id="agree-terms"
                  type="checkbox"
                  className={styles.termsCheckbox}
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <span>
                  I agree to the booking terms and cancellation policy. Confirmed bookings may be
                  cancelled up to 2 hours before the session.
                </span>
              </label>

              <button
                id="confirm-booking-btn"
                className={styles.confirmBtn}
                onClick={handleConfirm}
                disabled={!agreedToTerms || submitting}
              >
                {submitting ? (
                  <>
                    <span className={styles.btnSpinner} />
                    Processing...
                  </>
                ) : (
                  <>
                    Confirm Booking · {formatPrice(totalPrice)}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ── Right: Sticky Summary (Desktop) ── */}
          <aside className={styles.stickyAside}>
            <div className={styles.asideCard}>
              <h3 className={styles.asideTitle}>Order Summary</h3>
              <div className={styles.asideCourtName}>{courtName}</div>
              {venueName && <div className={styles.asideVenue}>{venueName}</div>}
              <hr className={styles.divider} />
              <div className={styles.asideRow}>
                <span>Date</span>
                <span>{formatDate(date)}</span>
              </div>
              <div className={styles.asideRow}>
                <span>Time</span>
                <span>{formatTime(startTime)}–{formatTime(endTime)}</span>
              </div>
              <div className={styles.asideRow}>
                <span>Duration</span>
                <span>{durationHours}h</span>
              </div>
              <hr className={styles.divider} />
              <div className={styles.asideTotalRow}>
                <span>Total</span>
                <span className={styles.asideTotal}>{formatPrice(totalPrice)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
