/**
 * Mirror AI — SessionCard (M4)
 * Implements: Component Library §M4
 */

import { ChevronRight } from 'lucide-react';
import type { ContextKey } from '../../../../../shared/types';
import ContextTag from '../../atoms/ContextTag';
import Badge from '../../atoms/Badge';
import styles from './SessionCard.module.css';

function getRelativeTime(d: Date): string {
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export interface SessionCardProps {
  id: string;
  createdAt: string;
  contextKey: ContextKey;
  overallScore?: number;
  durationSeconds: number;
  status: 'processing' | 'done' | 'failed' | 'cancelled';
  onClick?: (id: string) => void;
  className?: string;
}

export default function SessionCard({
  id,
  createdAt,
  contextKey,
  overallScore,
  durationSeconds,
  status,
  onClick,
  className = '',
}: SessionCardProps) {
  const dateObj = new Date(createdAt);
  const relativeTime = getRelativeTime(dateObj);
  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <button 
      className={`${styles.card} ${className}`}
      onClick={() => onClick?.(id)}
      disabled={!onClick}
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <ContextTag contextKey={contextKey} />
          <span className={styles.time}>{relativeTime}</span>
        </div>
        
        {status === 'done' && overallScore !== undefined && (
          <Badge label={overallScore.toFixed(1)} score={overallScore} />
        )}
        {status === 'failed' && <Badge label="Failed" variant="danger" />}
        {status === 'processing' && <Badge label="Processing" variant="neutral" />}
        {status === 'cancelled' && <Badge label="Cancelled" variant="neutral" />}
      </div>

      <div className={styles.footer}>
        <span className={styles.duration}>{formatDuration(durationSeconds)}</span>
        <ChevronRight size={18} className={styles.chevron} />
      </div>
    </button>
  );
}
