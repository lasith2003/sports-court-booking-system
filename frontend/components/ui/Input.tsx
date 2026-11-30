// ================================================================
// CourtHub — Reusable Input Component
// Supports label, helper text, error message, left & right icons
// Integrates cleanly with React Hook Form via forwardRef
// ================================================================

import React, { forwardRef } from 'react';
import styles from './ui.module.css';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      required,
      id,
      className,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`${styles.inputGroup} ${containerClassName || ''}`}>
        {label && (
          <label htmlFor={inputId} className={styles.inputLabel}>
            <span>
              {label}
              {required && <span className={styles.inputRequired}>*</span>}
            </span>
          </label>
        )}

        <div className={styles.inputWrapper}>
          {leftIcon && <span className={styles.inputIconLeft}>{leftIcon}</span>}

          <input
            ref={ref}
            id={inputId}
            required={required}
            className={`
              ${styles.inputElement}
              ${leftIcon ? styles.inputWithLeftIcon : ''}
              ${rightIcon ? styles.inputWithRightIcon : ''}
              ${error ? styles.inputError : ''}
              ${className || ''}
            `}
            {...props}
          />

          {rightIcon && <span className={styles.inputIconRight}>{rightIcon}</span>}
        </div>

        {error && <span className={styles.errorMessage}>{error}</span>}
        {!error && helperText && <span className={styles.helperMessage}>{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
