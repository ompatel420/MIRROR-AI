/**
 * Mirror AI — PersonaCard (M2)
 * Implements: Component Library §M2
 */

import React from 'react';
import type { PersonaKey } from '../../../../../shared/types';
import PersonaAvatar from '../../atoms/PersonaAvatar';
import Badge from '../../atoms/Badge';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './PersonaCard.module.css';

export interface PersonaCardProps {
  personaKey: PersonaKey;
  name: string;
  score?: number;
  feedback?: string;
  status: 'processing' | 'done' | 'failed';
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  className?: string;
}

export default function PersonaCard({
  personaKey,
  name,
  score,
  feedback,
  status,
  isExpanded = false,
  onToggleExpand,
  className = '',
}: PersonaCardProps) {
  const isDone = status === 'done';
  const isFailed = status === 'failed';
  const isProcessing = status === 'processing';

  return (
    <div className={`${styles.card} ${isExpanded ? styles.expanded : ''} ${className}`}>
      <button 
        className={styles.header} 
        onClick={onToggleExpand}
        disabled={!isDone}
        aria-expanded={isExpanded}
      >
        <div className={styles.headerLeft}>
          <PersonaAvatar personaKey={personaKey} size="sm" />
          <span className={styles.name}>{name}</span>
        </div>
        
        <div className={styles.headerRight}>
          {isProcessing && <span className={styles.processingText}>Analyzing...</span>}
          {isFailed && <Badge label="Failed" variant="danger" />}
          {isDone && score !== undefined && (
            <div className={styles.scoreArea}>
              <Badge label={score.toFixed(1)} score={score} />
              {isExpanded ? <ChevronUp size={16} className={styles.icon} /> : <ChevronDown size={16} className={styles.icon} />}
            </div>
          )}
        </div>
      </button>

      {isExpanded && isDone && feedback && (
        <div className={styles.body}>
          <p className={styles.feedback}>{feedback}</p>
        </div>
      )}
    </div>
  );
}
