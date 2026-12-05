/**
 * Mirror AI — ToggleSwitch (A5)
 * Implements: Component Library §A5
 */

import React, { InputHTMLAttributes } from 'react';
import styles from './ToggleSwitch.module.css';

export interface ToggleSwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  checked: boolean;
}

export default function ToggleSwitch({
  label,
  checked,
  className = '',
  disabled,
  id,
  ...props
}: ToggleSwitchProps) {
  const toggleId = id || `toggle-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <label className={`${styles.wrapper} ${disabled ? styles.disabled : ''} ${className}`} htmlFor={toggleId}>
      <span className={styles.label}>{label}</span>
      <div className={styles.switchContainer}>
        <input
          type="checkbox"
          id={toggleId}
          className={styles.input}
          checked={checked}
          disabled={disabled}
          role="switch"
          aria-checked={checked}
          {...props}
        />
        <div className={`${styles.track} ${checked ? styles.checked : ''}`}>
          <div className={`${styles.thumb} ${checked ? styles.thumbChecked : ''}`} />
        </div>
      </div>
    </label>
  );
}
