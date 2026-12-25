/**
 * Mirror AI — AppShell (Pro Liquid Glass Desktop)
 * Matching exact sidebar hierarchy from dashboard.png and record.png:
 * - Brand soundwave glyph & title
 * - Pro navigation with status badges (Soon)
 * - Command Palette (⌘K) quick trigger
 * - Pro Upgrade Glass Card
 */

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Mic, Clock, TrendingUp, User,
  Sparkles, Layers, Bot, Command, LogOut
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import CommandPalette from '../CommandPalette';
import styles from './AppShell.module.css';

interface NavItemDef {
  to: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  badge?: string;
}

const NAV_ITEMS: NavItemDef[] = [
  { to: '/home',     icon: Home,       label: 'Home' },
  { to: '/record',   icon: Mic,        label: 'Record' },
  { to: '/history',  icon: Clock,      label: 'History' },
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/practice', icon: Layers,     label: 'Practice Arena', badge: 'Soon' },
  { to: '/coach',    icon: Bot,        label: 'AI Coach',       badge: 'Soon' },
  { to: '/settings', icon: User,       label: 'Profile' },
];

export default function AppShell() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [cmdOpen, setCmdOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const displayName = user?.name || 'Alex Mercer';
  const displayInitial = displayName[0]?.toUpperCase() || 'A';
  const isPro = user?.tier === 'PRO' || user?.plan?.key === 'pro';

  return (
    <div className={styles.shell}>
      {/* ── Global Command Palette (⌘K) ─────────────────────────── */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onToggle={() => setCmdOpen(prev => !prev)}
      />

      {/* ── Sticky Liquid Glass Sidebar ─────────────────────────── */}
      <aside className={styles.sidebar}>
        {/* Brand Header */}
        <div className={styles.logo} onClick={() => navigate('/home')}>
          <div className={styles.logoIcon}>
            {/* Custom 3-bar soundwave glyph from reference */}
            <span className={styles.waveBar1} />
            <span className={styles.waveBar2} />
            <span className={styles.waveBar3} />
            <span className={styles.waveBar4} />
          </div>
          <span className={styles.logoText}>Mirror AI</span>
        </div>

        {/* Quick Search Shortcut Pill */}
        <button
          className={styles.searchTrigger}
          onClick={() => setCmdOpen(true)}
          aria-label="Search or run command"
        >
          <div className={styles.searchTriggerLeft}>
            <Command size={13} />
            <span>Search or command…</span>
          </div>
          <span className={styles.kbdBadge}>⌘K</span>
        </button>

        {/* Primary Navigation */}
        <nav className={styles.nav}>
          {NAV_ITEMS.map(({ to, icon: Icon, label, badge }) => (
            badge ? (
              <div key={label} className={styles.navItemDisabled}>
                <div className={styles.navItemContent}>
                  <Icon size={17} />
                  <span>{label}</span>
                </div>
                <span className={styles.soonBadge}>{badge}</span>
              </div>
            ) : (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <div className={styles.navItemContent}>
                  <Icon size={17} />
                  <span>{label}</span>
                </div>
              </NavLink>
            )
          ))}
        </nav>

        {/* Upgrade to Pro Card */}
        {!isPro && (
          <div className={styles.upgradeCard}>
            <div className={styles.upgradeIconBox}>
              <Sparkles size={16} />
            </div>
            <h3 className={styles.upgradeTitle}>Upgrade to Pro</h3>
            <p className={styles.upgradeDesc}>
              Unlock unlimited sessions, advanced insights and custom personas.
            </p>
            <button
              className={styles.upgradeBtn}
              onClick={() => navigate('/paywall')}
            >
              Upgrade Now
            </button>
          </div>
        )}

        {/* User Capsule with 1-Click Logout Action */}
        <div className={styles.userFooter}>
          <div
            className={styles.userFooterLeft}
            onClick={() => navigate('/settings')}
            title="Open Studio Settings"
          >
            <div className={styles.userAvatar}>
              <span>{displayInitial}</span>
            </div>
            <div className={styles.userMeta}>
              <span className={styles.userNameText}>{displayName}</span>
              <span className={styles.userTierText}>{isPro ? 'Pro Studio' : 'Free Plan'}</span>
            </div>
          </div>

          <button
            className={styles.sidebarLogoutBtn}
            onClick={handleLogout}
            title="Log Out to Auth Screen"
            aria-label="Log Out to Auth Screen"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* ── Main Content Stage ───────────────────────────────────── */}
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
