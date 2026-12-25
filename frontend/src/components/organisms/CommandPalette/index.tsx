/**
 * Mirror AI — Pro Command Palette (⌘K)
 * Inspired by Raycast, Apple Spotlight, and Linear.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Mic, Home, Clock, TrendingUp,
  Settings, Upload, ArrowRight, X,
} from 'lucide-react';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export default function CommandPalette({ isOpen, onClose, onToggle }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const commands = [
    { id: 'record', title: 'Start Recording Session', desc: 'Capture voice or video with AI feedback', icon: Mic, path: '/record', shortcut: 'R' },
    { id: 'upload', title: 'Upload Audio/Video File', desc: 'Analyze pre-recorded speech or interview', icon: Upload, path: '/record', shortcut: 'U' },
    { id: 'home', title: 'Dashboard Overview', desc: 'KPIs, stats, and coaching insights', icon: Home, path: '/home', shortcut: 'H' },
    { id: 'history', title: 'Recent Sessions', desc: 'Review transcripts and persona ratings', icon: Clock, path: '/history', shortcut: 'S' },
    { id: 'progress', title: 'Growth & Analytics', desc: 'Pacing, filler words, and resonance trends', icon: TrendingUp, path: '/progress', shortcut: 'P' },
    { id: 'settings', title: 'Settings & Audio Devices', desc: 'Microphone, camera, and persona presets', icon: Settings, path: '/settings', shortcut: ',' },
  ];

  const filtered = commands.filter(c => 
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.desc.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuery('');
        onToggle();
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (filtered.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          navigate(filtered[selectedIndex].path);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, navigate, onClose, onToggle]);

  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="Command Palette">
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        {/* Search Input Bar */}
        <div className={styles.searchRow}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.input}
            placeholder="Search commands, tools, or sessions…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close Command Palette">
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className={styles.list}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>No commands matching &ldquo;{query}&rdquo;</div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  className={`${styles.item} ${isSelected ? styles.itemActive : ''}`}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <div className={styles.itemIcon}>
                    <Icon size={16} />
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemTitle}>{item.title}</span>
                    <span className={styles.itemDesc}>{item.desc}</span>
                  </div>
                  <div className={styles.shortcutBadge}>{item.shortcut}</div>
                  <ArrowRight size={14} className={styles.arrowIcon} />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className={styles.footer}>
          <div className={styles.footerHint}>
            <span className={styles.kbd}>↑</span>
            <span className={styles.kbd}>↓</span> Navigate
          </div>
          <div className={styles.footerHint}>
            <span className={styles.kbd}>↵</span> Select
          </div>
          <div className={styles.footerHint}>
            <span className={styles.kbd}>ESC</span> Dismiss
          </div>
        </div>
      </div>
    </div>
  );
}
