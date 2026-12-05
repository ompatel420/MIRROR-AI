/**
 * Mirror AI — IconButton (A2)
 * Implements: Component Library §A2
 */

import React, { ButtonHTMLAttributes } from 'react';
import styles from './IconButton.module.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'ghost' | 'surface' | 'accent';
  size?: 'sm' | 'md' | 'lg';
}

export default function IconButton({
  variant = 'ghost',
  size = 'md',
  className = '',
  disabled,
  children,
  ...props
}: IconButtonProps) {
  const rootClass = [
    styles.iconButton,
    styles[variant],
    styles[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={rootClass}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
