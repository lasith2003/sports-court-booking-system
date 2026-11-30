// ================================================================
// CourtHub — Button Component
// Variants: primary | secondary | ghost | danger | outline
// Sizes: sm | md | lg
// ================================================================

import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import styles from './ui.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const cls = [
    styles.btn,
    styles[`btn_${variant}`],
    styles[`btn_${size}`],
    fullWidth ? styles.btn_full : '',
    isLoading ? styles.btn_loading : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={cls} disabled={disabled || isLoading} {...props}>
      {isLoading ? (
        <span className={styles.btnSpinner} aria-hidden="true" />
      ) : (
        leftIcon && <span className={styles.btnIcon}>{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className={styles.btnIcon}>{rightIcon}</span>
      )}
    </button>
  );
}
