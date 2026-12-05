/**
 * Mirror AI — Badge (A6)
 * Implements: Component Library §A6 (Score Badge)
 */

import React from 'react';
import { SCORE_THRESHOLDS } from '../../../lib/constants';
import styles from './Badge.module.css';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string | number;
  variant?: BadgeVariant;
  score?: number; // If provided, derives variant automatically
  className?: string;
}

export default function Badge({
  label,
  variant = 'neutral',
  score,
  className = '',
}: BadgeProps) {
  let activeVariant = variant;

  if (score !== undefined) {
    if (score >= SCORE_THRESHOLDS.excellent) activeVariant = 'success';
    else if (score >= SCORE_THRESHOLDS.attention) activeVariant = 'warning';
    else activeVariant = 'danger';
  }

  return (
    <span className={`${styles.badge} ${styles[activeVariant]} ${className}`}>
      {label}
    </span>
  );
}
