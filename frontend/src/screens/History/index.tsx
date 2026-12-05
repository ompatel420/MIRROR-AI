import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ChevronRight,
  Briefcase, TrendingUp, BookOpen, Users,
  Sparkles, Calendar, Mic
} from 'lucide-react';
import { get } from '../../lib/api';
import { useDemoData } from '../../contexts/DemoDataContext';
import styles from './History.module.css';

interface HistoryItem {
  id: string;
  title: string;
  context: string;
  date: string;
  duration: string;
  score: number;
  grade: 'Good' | 'Fair' | 'Needs work';
  personas: string[];
  keyFeedback: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
}

const ALL_SESSIONS: HistoryItem[] = [
  {
    id: 's-1',
    title: 'Product Manager Interview',
    context: 'Interview',
    date: '12 May 2025, 08:42 PM',
    duration: '8:42 min',
    score: 86,
    grade: 'Good',
    personas: ['Recruiter', 'Investor', 'Manager'],
    keyFeedback: 'Exceptional structure using STAR method. Reduce filler words in opening 30 seconds.',
    icon: Briefcase,
    iconBg: '#6366f1',
  },
  {
    id: 's-2',
    title: 'Investor Pitch Practice',
    context: 'Pitch',
    date: '10 May 2025, 06:15 PM',
    duration: '6:15 min',
    score: 72,
    grade: 'Fair',
    personas: ['Investor', 'Manager'],
    keyFeedback: 'Strong market hook, but pacing sped up significantly during unit economics discussion.',
    icon: TrendingUp,
    iconBg: '#f59e0b',
  },
  {
    id: 's-3',
    title: 'Teaching Demo Session',
    context: 'Lecture',
    date: '8 May 2025, 10:03 AM',
    duration: '10:03 min',
    score: 81,
    grade: 'Good',
    personas: ['Professor', 'Recruiter'],
    keyFeedback: 'Clear pedagogical progression and concept anchoring. Excellent vocal variety.',
    icon: BookOpen,
    iconBg: '#38bdf8',
  },
  {
    id: 's-4',
    title: 'Team Meeting Contribution',
    context: 'Meeting',
    date: '6 May 2025, 04:32 PM',
    duration: '4:32 min',
    score: 65,
    grade: 'Needs work',
    personas: ['Manager', 'Recruiter'],
    keyFeedback: 'High filler word frequency ("like", "you know"). Work on deliberate pauses.',
    icon: Users,
    iconBg: '#f43f5e',
  },
];

export default function HistoryScreen() {
  const navigate = useNavigate();
  const { showMockData } = useDemoData();
  const [search, setSearch] = useState('');
  const [filterContext, setFilterContext] = useState('All');
  const [sqliteSessions, setSqliteSessions] = useState<HistoryItem[]>([]);

  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await get<any[]>('/sessions');
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const mapped: HistoryItem[] = res.data.map(s => {
            const ctxLabel = s.context?.label || 'General';
            const durationSec = s.durationSeconds || 120;
            const durationStr = `${Math.floor(durationSec / 60)}:${(durationSec % 60).toString().padStart(2, '0')} min`;
            const score = s.overallScore || 80;
            const grade = score >= 80 ? 'Good' : score >= 70 ? 'Fair' : 'Needs work';
            const dateStr = s.createdAt
              ? new Date(s.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
              : 'Today';

            let IconComponent = Briefcase;
            let iconBg = '#6366f1';
            if (ctxLabel.toLowerCase().includes('pitch')) {
              IconComponent = TrendingUp;
              iconBg = '#f59e0b';
            } else if (ctxLabel.toLowerCase().includes('lecture')) {
              IconComponent = BookOpen;
              iconBg = '#38bdf8';
            } else if (ctxLabel.toLowerCase().includes('meeting')) {
              IconComponent = Users;
              iconBg = '#f43f5e';
            }

            const personaList = s.sessionPersonas?.map((sp: any) => sp.persona?.displayName || sp.persona?.key) || ['Recruiter', 'Investor'];

            return {
              id: s.id,
              title: `${ctxLabel} Session`,
              context: ctxLabel,
              date: dateStr,
              duration: durationStr,
              score,
              grade: grade as 'Good' | 'Fair' | 'Needs work',
              personas: personaList.length > 0 ? personaList : ['Recruiter', 'Investor'],
              keyFeedback: s.topStrength || s.verdict || 'Clear, structured delivery with disciplined pacing.',
              icon: IconComponent,
              iconBg,
            };
          });
          setSqliteSessions(mapped);
        }
      } catch (e) {
        console.error('Failed to load sessions in history:', e);
      }
    }
    fetchSessions();
  }, []);

  const sessionListToUse = showMockData
    ? (sqliteSessions.length > 0 ? [...sqliteSessions, ...ALL_SESSIONS] : ALL_SESSIONS)
    : sqliteSessions;

  const filtered = sessionListToUse.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase()) ||
                          s.keyFeedback.toLowerCase().includes(search.toLowerCase());
    const matchesContext = filterContext === 'All' || s.context.toLowerCase() === filterContext.toLowerCase();
    return matchesSearch && matchesContext;
  });

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Session History</h1>
          <p className={styles.pageSub}>
            Review recordings, persona critiques, and historical score trajectories.
          </p>
        </div>

        <button
          className={styles.newSessionBtn}
          onClick={() => navigate('/record')}
        >
          <Sparkles size={16} />
          <span>New Session</span>
        </button>
      </header>

      {/* Filter and Search Bar */}
      <div className={styles.filterBar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search sessions or feedback…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.chipsRow}>
          {['All', 'Interview', 'Pitch', 'Lecture', 'Meeting'].map(cat => (
            <button
              key={cat}
              className={`${styles.filterChip} ${filterContext === cat ? styles.chipActive : ''}`}
              onClick={() => setFilterContext(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', margin: '20px 0' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#818cf8' }}>
            <Mic size={24} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#ffffff', marginBottom: '8px' }}>
            {search || filterContext !== 'All' ? 'No matching recordings found' : 'No recorded sessions yet'}
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 20px', lineHeight: 1.5 }}>
            {search || filterContext !== 'All'
              ? 'Try adjusting your search terms or filter selection.'
              : 'Complete a speech rehearsal in the Studio to track your vocal progress and see your multi-persona critiques here.'}
          </p>
          <button
            onClick={() => navigate('/record')}
            style={{ padding: '10px 22px', borderRadius: '8px', background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            Start a Session
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(session => {
            const Icon = session.icon;
            return (
              <div
                key={session.id}
                className={styles.card}
                onClick={() => navigate(`/report/${session.id}`)}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.iconCircle} style={{ backgroundColor: session.iconBg }}>
                    <Icon size={18} />
                  </div>
                  <div className={styles.badgeRow}>
                    <span className={styles.contextBadge}>{session.context}</span>
                    <div className={styles.scorePill}>
                      <span className={styles.scoreVal}>{session.score}</span>
                      <span className={styles.scoreGrade}>{session.grade}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.sessionTitle}>{session.title}</h3>
                  <div className={styles.dateDuration}>
                    <Calendar size={13} />
                    <span>{session.date}</span>
                    <span>•</span>
                    <span>{session.duration}</span>
                  </div>
                  <p className={styles.feedbackSnippet}>{session.keyFeedback}</p>
                </div>

                <div className={styles.cardFooter}>
                  <div className={styles.personasTags}>
                    {session.personas.map(p => (
                      <span key={p} className={styles.personaTag}>{p}</span>
                    ))}
                  </div>
                  <span className={styles.viewReportAction}>
                    View report <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}