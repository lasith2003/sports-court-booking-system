// ================================================================
// CourtHub — Shared Utility Functions
// ================================================================

/** Conditionally join class names (lightweight cn utility) */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Format a numeric price into Sri Lankan Rupee format: Rs. 1,500 */
export function formatPrice(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return 'Rs. 0';
  return `Rs. ${num.toLocaleString('en-LK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

/** Format ISO date string to readable: "Tue, 18 Sep 2026" */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-LK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Format "HH:mm" to "6:00 AM" */
export function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

/** Get today's date as YYYY-MM-DD */
export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

/** Get next N days as YYYY-MM-DD strings (includes today at index 0) */
export function getNextDays(n: number): string[] {
  const days: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

/** Short label for day tabs: index 0 → "Today", 1 → "Tomorrow", else "Mon 18" */
export function formatDayTab(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-LK', { weekday: 'short', day: 'numeric' });
}

/**
 * Generate 1-hour time slots between openingTime and closingTime.
 * E.g. openingTime="06:00", closingTime="22:00" → [{ start:"06:00", end:"07:00" }, ...]
 */
export function parseSlots(
  openingTime: string,
  closingTime: string,
): { start: string; end: string }[] {
  const slots: { start: string; end: string }[] = [];
  const [openH, openM] = openingTime.split(':').map(Number);
  const [closeH, closeM] = closingTime.split(':').map(Number);

  let currentH = openH;
  let currentM = openM;

  while (true) {
    const nextH = currentH + 1;
    const nextM = currentM;
    if (nextH > closeH || (nextH === closeH && nextM >= closeM)) break;

    const start = `${currentH.toString().padStart(2, '0')}:${currentM.toString().padStart(2, '0')}`;
    const end = `${nextH.toString().padStart(2, '0')}:${nextM.toString().padStart(2, '0')}`;
    slots.push({ start, end });

    currentH = nextH;
    currentM = nextM;
  }

  return slots;
}

/** Compute booking duration in hours from startTime and endTime strings */
export function getDurationHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  return (eh * 60 + em - (sh * 60 + sm)) / 60;
}

/** Sport type → display label map */
export const SPORT_LABELS: Record<string, string> = {
  BADMINTON: 'Badminton',
  TENNIS: 'Tennis',
  FUTSAL: 'Futsal',
  BASKETBALL: 'Basketball',
  SQUASH: 'Squash',
  CRICKET_NET: 'Cricket Net',
};

/** Sport type → emoji map */
export const SPORT_EMOJIS: Record<string, string> = {
  BADMINTON: '🏸',
  TENNIS: '🎾',
  FUTSAL: '⚽',
  BASKETBALL: '🏀',
  SQUASH: '🏓',
  CRICKET_NET: '🏏',
};

/** Sport type → hsl accent color */
export const SPORT_COLORS: Record<string, string> = {
  BADMINTON: 'hsl(158, 80%, 42%)',
  TENNIS: 'hsl(38, 92%, 50%)',
  FUTSAL: 'hsl(217, 91%, 60%)',
  BASKETBALL: 'hsl(25, 90%, 55%)',
  SQUASH: 'hsl(280, 70%, 60%)',
  CRICKET_NET: 'hsl(142, 71%, 45%)',
};

/** Booking status → display label */
export const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
};

/** Generate a WhatsApp direct share link with formatted booking details */
export function generateWhatsAppBookingShareUrl(booking: {
  courtName?: string;
  venueName?: string;
  city?: string;
  sport?: string;
  date: string;
  startTime: string;
  endTime: string;
  totalPrice?: string | number;
}): string {
  const sportEmoji =
    booking.sport && SPORT_EMOJIS[booking.sport]
      ? SPORT_EMOJIS[booking.sport]
      : '🏆';
  const sportName =
    booking.sport && SPORT_LABELS[booking.sport]
      ? SPORT_LABELS[booking.sport]
      : '';

  const lines = [
    `${sportEmoji} *CourtHub Booking Confirmed!*`,
    '',
    booking.venueName
      ? `📍 *Venue:* ${booking.venueName}${booking.city ? `, ${booking.city}` : ''}`
      : '',
    booking.courtName
      ? `🏟️ *Court:* ${booking.courtName}${sportName ? ` (${sportName})` : ''}`
      : '',
    `📅 *Date:* ${formatDate(booking.date)}`,
    `⏰ *Time:* ${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}`,
    booking.totalPrice ? `💵 *Amount:* ${formatPrice(booking.totalPrice)}` : '',
    '',
    'See you on the court! 🔥',
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/?text=${text}`;
}

/** Format ISO date string to relative time (e.g. "Just now", "5m ago", "2h ago", "1d ago") */
export function formatRelativeTime(dateStr: string): string {
  const now = new Date().getTime();
  const date = new Date(dateStr).getTime();
  const diffInSeconds = Math.max(0, Math.floor((now - date) / 1000));

  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return new Date(dateStr).toLocaleDateString('en-LK', { month: 'short', day: 'numeric' });
}

