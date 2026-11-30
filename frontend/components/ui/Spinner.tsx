// ================================================================
// CourtHub — Spinner Component
// Usage: <Spinner size="md" /> or <Spinner size="sm" color="white" />
// ================================================================

import styles from './ui.module.css';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
  /** aria-label for screen readers */
  label?: string;
}

export function Spinner({ size = 'md', className = '', label = 'Loading...' }: SpinnerProps) {
  const cls = [styles.spinner, styles[`spinner_${size}`], className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={cls} role="status" aria-label={label}>
      <span className={styles.spinnerRing} />
    </span>
  );
}

// ── Full-page loading overlay ─────────────────────────────────────

export function PageSpinner() {
  return (
    <div className={styles.pageSpinner}>
      <Spinner size="xl" />
      <p className={styles.pageSpinnerText}>Loading…</p>
    </div>
  );
}
