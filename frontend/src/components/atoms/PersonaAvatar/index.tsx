/**
 * Mirror AI — PersonaAvatar (A7)
 * Implements: Component Library §A7
 */

import React from 'react';
import type { PersonaKey } from '../../../../../shared/types';
import styles from './PersonaAvatar.module.css';

export interface PersonaAvatarProps {
  personaKey: PersonaKey;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Temporary mapping for initials until real assets/images are generated
const INITIALS_MAP: Record<PersonaKey, string> = {
  teacher: 'T',
  investor: 'I',
  hr: 'HR',
  friend: 'F',
  ceo: 'CEO',
  beginner: 'B',
  general: 'G',
};

export default function PersonaAvatar({
  personaKey,
  size = 'md',
  className = '',
}: PersonaAvatarProps) {
  const initials = INITIALS_MAP[personaKey] || 'U';

  return (
    <div className={`${styles.avatar} ${styles[size]} ${className}`} aria-label={`${personaKey} persona avatar`}>
      <span className={styles.initials}>{initials}</span>
    </div>
  );
}
