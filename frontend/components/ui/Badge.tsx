// ================================================================
// CourtHub — Badge Component
// Variants: default | success | warning | error | info | primary
// ================================================================

import { type ReactNode } from 'react';
import styles from './ui.module.css';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  /** Small dot indicator instead of text */
  dot?: boolean;
}

export function Badge({
  variant = 'default',
  children,
  className = '',
  dot = false,
}: BadgeProps) {
  const cls = [
    styles.badge,
    styles[`badge_${variant}`],
    dot ? styles.badge_dot : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={cls}>{children}</span>;
}
