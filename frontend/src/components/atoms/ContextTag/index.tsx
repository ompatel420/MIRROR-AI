/**
 * Mirror AI — ContextTag (A8)
 * Implements: Component Library §A8
 */

import React from 'react';
import type { ContextKey } from '../../../../../shared/types';
import { Briefcase, Mic, Presentation, Users, GraduationCap, FileText } from 'lucide-react';
import styles from './ContextTag.module.css';

export interface ContextTagProps {
  contextKey: ContextKey;
  className?: string;
}

const CONTEXT_CONFIG: Record<ContextKey, { label: string; icon: React.ElementType }> = {
  interview: { label: 'Job Interview', icon: Briefcase },
  pitch: { label: 'Startup Pitch', icon: Presentation },
  lecture: { label: 'Lecture', icon: GraduationCap },
  meeting: { label: 'Meeting', icon: Users },
  podcast: { label: 'Podcast', icon: Mic },
  custom: { label: 'Custom', icon: FileText },
};

export default function ContextTag({
  contextKey,
  className = '',
}: ContextTagProps) {
  const config = CONTEXT_CONFIG[contextKey];
  if (!config) return null;

  const Icon = config.icon;

  return (
    <div className={`${styles.tag} ${className}`}>
      <Icon size={14} className={styles.icon} />
      <span className={styles.label}>{config.label}</span>
    </div>
  );
}
