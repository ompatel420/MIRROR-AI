/**
 * Mirror AI — MetricRing & MetricBar (M3)
 * Implements: Component Library §M3
 */

import React from 'react';
import { SCORE_THRESHOLDS } from '../../../lib/constants';
import styles from './MetricRing.module.css';

export interface MetricRingProps {
  score: number; // 0-10
  label: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function MetricRing({ score, label, size = 'md', className = '' }: MetricRingProps) {
  const radius = size === 'sm' ? 24 : size === 'md' ? 32 : 48;
  const strokeWidth = size === 'sm' ? 4 : 6;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 10) * circumference;

  let colorClass = styles.danger;
  if (score >= SCORE_THRESHOLDS.excellent) colorClass = styles.success;
  else if (score >= SCORE_THRESHOLDS.attention) colorClass = styles.warning;

  return (
    <div className={`${styles.ringContainer} ${styles[size]} ${className}`}>
      <svg
        height={radius * 2}
        width={radius * 2}
        className={styles.svg}
      >
        <circle
          className={styles.ringTrack}
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          className={`${styles.ringProgress} ${colorClass}`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className={styles.scoreText}>
        <span className={styles.scoreValue}>{score.toFixed(1)}</span>
      </div>
      {label && <span className={styles.ringLabel}>{label}</span>}
    </div>
  );
}

export interface MetricBarProps {
  score: number; // 0-10
  label: string;
  className?: string;
}

export function MetricBar({ score, label, className = '' }: MetricBarProps) {
  let colorClass = styles.bgDanger;
  if (score >= SCORE_THRESHOLDS.excellent) colorClass = styles.bgSuccess;
  else if (score >= SCORE_THRESHOLDS.attention) colorClass = styles.bgWarning;

  const percentage = (score / 10) * 100;

  return (
    <div className={`${styles.barContainer} ${className}`}>
      <div className={styles.barHeader}>
        <span className={styles.barLabel}>{label}</span>
        <span className={styles.barScore}>{score.toFixed(1)}</span>
      </div>
      <div className={styles.barTrack}>
        <div 
          className={`${styles.barProgress} ${colorClass}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
