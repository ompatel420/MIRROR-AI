/**
 * Mirror AI — PersonaSelectionTile (M1)
 * Implements: Component Library §M1
 */

import React from 'react';
import type { PersonaKey } from '../../../../../shared/types';
import PersonaAvatar from '../../atoms/PersonaAvatar';
import { Lock } from 'lucide-react';
import styles from './PersonaSelectionTile.module.css';

export interface PersonaSelectionTileProps {
  personaKey: PersonaKey;
  name: string;
  description: string;
  selected: boolean;
  locked?: boolean;
  onToggle: (personaKey: PersonaKey) => void;
  className?: string;
}

export default function PersonaSelectionTile({
  personaKey,
  name,
  description,
  selected,
  locked = false,
  onToggle,
  className = '',
}: PersonaSelectionTileProps) {
  const rootClass = [
    styles.tile,
    selected ? styles.selected : '',
    locked ? styles.locked : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={rootClass}
      onClick={() => !locked && onToggle(personaKey)}
      disabled={locked}
      aria-pressed={selected}
    >
      <div className={styles.header}>
        <PersonaAvatar personaKey={personaKey} size="md" />
        <div className={styles.info}>
          <span className={styles.name}>{name}</span>
          <span className={styles.description}>{description}</span>
        </div>
      </div>
      
      <div className={styles.actionArea}>
        {locked ? (
          <div className={styles.lockContainer}>
            <Lock size={16} />
            <span className={styles.proLabel}>PRO</span>
          </div>
        ) : (
          <div className={`${styles.checkbox} ${selected ? styles.checkboxSelected : ''}`} />
        )}
      </div>
    </button>
  );
}
