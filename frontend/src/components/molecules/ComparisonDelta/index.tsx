/**
 * Mirror AI — ComparisonDelta (M9)
 * Implements: Component Library §M9
 */

import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import styles from './ComparisonDelta.module.css';

export interface ComparisonDeltaProps {
  value: number; // The difference
  label?: string;
  isPositiveGood?: boolean; // Some metrics (like filler words) are better when lower
  className?: string;
}

export default function ComparisonDelta({
  value,
  label,
  isPositiveGood = true,
  className = '',
}: ComparisonDeltaProps) {
  const isUp = value > 0;
  const isDown = value < 0;
  const isFlat = value === 0;

  const isGood = (isUp && isPositiveGood) || (isDown && !isPositiveGood);
  const isBad = (isUp && !isPositiveGood) || (isDown && isPositiveGood);

  let variantClass = styles.neutral;
  if (isGood && !isFlat) variantClass = styles.positive;
  if (isBad && !isFlat) variantClass = styles.negative;

  const Icon = isUp ? ArrowUp : isDown ? ArrowDown : Minus;
  const displayValue = Math.abs(value).toFixed(1);

  return (
    <div className={`${styles.container} ${variantClass} ${className}`}>
      <Icon size={14} className={styles.icon} />
      <span className={styles.value}>{displayValue}</span>
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
