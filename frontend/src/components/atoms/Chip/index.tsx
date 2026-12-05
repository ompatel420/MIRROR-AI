/**
 * Mirror AI — Chip (A4)
 * Implements: Component Library §A4
 */

import React, { ButtonHTMLAttributes } from 'react';
import styles from './Chip.module.css';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  selected?: boolean;
  variant?: 'outline' | 'filled';
}

export default function Chip({
  label,
  selected = false,
  variant = 'outline',
  className = '',
  ...props
}: ChipProps) {
  const rootClass = [
    styles.chip,
    styles[variant],
    selected ? styles.selected : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={rootClass}
      aria-pressed={selected}
      {...props}
    >
      {label}
    </button>
  );
}
