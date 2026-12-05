/**
 * Mirror AI — ProcessingState (M6)
 * Implements: Component Library §M6
 */

import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './ProcessingState.module.css';

export interface ProcessingStateProps {
  statusText: string;
  progress?: number; // 0-100; if undefined, indeterminate spinner is shown
  className?: string;
}

export default function ProcessingState({
  statusText,
  progress,
  className = '',
}: ProcessingStateProps) {
  const isDeterminate = progress !== undefined;

  return (
    <div className={`${styles.container} ${className}`}>
      <div className={styles.visual}>
        {isDeterminate ? (
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>
        ) : (
          <Loader2 size={40} className={styles.spinner} />
        )}
      </div>
      <p className={styles.statusText}>{statusText}</p>
    </div>
  );
}
