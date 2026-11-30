// ================================================================
// CourtHub — Card Component
// Variants: default | glass | elevated | flat
// ================================================================

import { type HTMLAttributes, type ReactNode } from 'react';
import styles from './ui.module.css';

export type CardVariant = 'default' | 'glass' | 'elevated' | 'flat';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Adds hover lift animation */
  hoverable?: boolean;
}

export function Card({
  variant = 'default',
  children,
  padding = 'md',
  hoverable = false,
  className = '',
  ...props
}: CardProps) {
  const cls = [
    styles.card,
    styles[`card_${variant}`],
    styles[`card_pad_${padding}`],
    hoverable ? styles.card_hoverable : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} {...props}>
      {children}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.cardHeader} ${className}`}>{children}</div>;
}

export function CardBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.cardBody} ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.cardFooter} ${className}`}>{children}</div>;
}
