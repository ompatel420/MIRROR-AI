/**
 * Mirror AI — Toast (M7)
 * Implements: Component Library §M7
 */

import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import IconButton from '../../atoms/IconButton';
import styles from './Toast.module.css';

export type ToastVariant = 'neutral' | 'success' | 'danger';

export interface ToastProps {
  id: string;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  onDismiss: (id: string) => void;
}

export default function Toast({
  id,
  message,
  variant = 'neutral',
  durationMs = 4000,
  onDismiss,
}: ToastProps) {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (durationMs <= 0) return;
    
    const timer = setTimeout(() => {
      setIsClosing(true);
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs]);

  const handleAnimationEnd = () => {
    if (isClosing) {
      onDismiss(id);
    }
  };

  const Icon = variant === 'success' ? CheckCircle2 : variant === 'danger' ? XCircle : Info;

  return (
    <div 
      className={`${styles.toast} ${styles[variant]} ${isClosing ? styles.closing : ''}`}
      role="alert"
      onAnimationEnd={handleAnimationEnd}
    >
      <Icon size={20} className={styles.icon} />
      <span className={styles.message}>{message}</span>
      <IconButton
        variant="ghost"
        size="sm"
        onClick={() => setIsClosing(true)}
        aria-label="Dismiss"
        className={styles.closeBtn}
      >
        <X size={16} />
      </IconButton>
    </div>
  );
}
