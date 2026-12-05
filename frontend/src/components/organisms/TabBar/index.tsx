/**
 * Mirror AI — Tab Bar (O2)
 * Implements: Component Library §O2, DECISIONS.md D-12
 * Layout: Home | History | ⬤ Record (center) | Progress | Profile
 * Practice tab HIDDEN per D-12.
 *
 * STATUS: STUB — full implementation in Phase 2.
 * Full spec in Component Library §O2: accent icon+label on active,
 * text-secondary on inactive, center Record button visually elevated.
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Clock, Plus, TrendingUp, User } from 'lucide-react';
import styles from './TabBar.module.css';

const NAV_ITEMS = [
  { to: '/home',     icon: Home,       label: 'Home'     },
  { to: '/history',  icon: Clock,      label: 'History'  },
  // center Record button — handled separately below
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/settings', icon: User,       label: 'Profile'  },
];

export default function TabBar() {
  const navigate = useNavigate();

  return (
    <nav className={styles.tabBar} aria-label="Main navigation">
      {/* Left two items */}
      {NAV_ITEMS.slice(0, 2).map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `${styles.tabItem} ${isActive ? styles.active : ''}`
          }
          aria-label={label}
        >
          <Icon size={22} aria-hidden="true" />
          <span className={styles.tabLabel}>{label}</span>
        </NavLink>
      ))}

      {/* Center: Record button */}
      <button
        className={styles.recordButton}
        onClick={() => navigate('/record')}
        aria-label="Start new recording"
      >
        <Plus size={26} aria-hidden="true" />
      </button>

      {/* Right two items */}
      {NAV_ITEMS.slice(2).map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `${styles.tabItem} ${isActive ? styles.active : ''}`
          }
          aria-label={label}
        >
          <Icon size={22} aria-hidden="true" />
          <span className={styles.tabLabel}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
