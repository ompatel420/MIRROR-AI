/**
 * Mirror AI — Home Screen (Masterpiece Desktop Edition)
 * Matches dashboard.png with pixel-perfect fidelity:
 * - Dynamic greeting & topbar with notifications & avatar
 * - 4 Stat Cards (Total Sessions, Avg. Overall Score, Best Score, Current Streak)
 * - Start a new session CTA banner with audio/video options
 * - Two-column analytics: Recent Sessions list & Interactive "Your Growth" Chart
 * - Full-width "Suggested focus area" actionable insight card
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mic, TrendingUp, Flame, Bell,
  Upload, Briefcase, Presentation,
  BookOpen, Users, Target, MoreVertical,
  CheckCircle2, ChevronDown, ToggleLeft, ToggleRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoData } from '../../contexts/DemoDataContext';
import { get } from '../../lib/api';
import styles from './Home.module.css';

// ─── Growth Chart Mock Data ──────────────────────────────────────────────────
const GROWTH_DATA = [
  { date: '20 Apr', score: 38, variety: 52, wpm: 122, fillers: 11 },
  { date: '27 Apr', score: 68, variety: 66, wpm: 134, fillers: 7 },
  { date: '4 May',  score: 58, variety: 61, wpm: 152, fillers: 8 },
  { date: '11 May', score: 72, variety: 74, wpm: 145, fillers: 5 },
  { date: '18 May', score: 78, variety: 82, wpm: 141, fillers: 3 },
];

// ─── Recent Sessions List ────────────────────────────────────────────────────
interface SessionItem {
  id: string;
  title: string;
  context: string;
  date: string;
  duration: string;
  score: number;
  grade: 'Good' | 'Fair' | 'Needs work';
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
}

const RECENT_SESSIONS: SessionItem[] = [
  {
    id: 's-1',
    title: 'Product Manager Interview',
    context: 'Interview',
    date: '12 May 2025',
    duration: '8:42 min',
    score: 86,
    grade: 'Good',
    icon: Briefcase,
    iconBg: '#6366f1',
  },
  {
    id: 's-2',
    title: 'Investor Pitch Practice',
    context: 'Pitch',
    date: '10 May 2025',
    duration: '6:15 min',
    score: 72,
    grade: 'Fair',
    icon: Presentation,
    iconBg: '#f59e0b',
  },
  {
    id: 's-3',
    title: 'Teaching Demo Session',
    context: 'Lecture',
    date: '8 May 2025',
    duration: '10:03 min',
    score: 81,
    grade: 'Good',
    icon: BookOpen,
    iconBg: '#38bdf8',
  },
  {
    id: 's-4',
    title: 'Team Meeting Contribution',
    context: 'Meeting',
    date: '6 May 2025',
    duration: '4:32 min',
    score: 65,
    grade: 'Needs work',
    icon: Users,
    iconBg: '#f43f5e',
  },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getGradeColor(grade: string) {
  if (grade === 'Good') return 'var(--signal-emerald-text)';
  if (grade === 'Fair') return 'var(--signal-amber-text)';
  return 'var(--signal-rose-text)';
}

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { showMockData, toggleMockData } = useDemoData();
  const navigate = useNavigate();
  const [metricFilter, setMetricFilter] = useState('Overall Score');
  const [filterOpen, setFilterOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    async function loadSessions() {
      try {
        const res = await get<any[]>('/sessions');
        if (res.data && Array.isArray(res.data)) {
          setSessions(res.data);
        }
      } catch (e) {
        console.error('Failed to load SQLite sessions:', e);
      }
    }
    loadSessions();
  }, []);

  const totalSessionsCount = showMockData
    ? (sessions.length > 0 ? sessions.length + 22 : 24)
    : sessions.length;

  const avgScore = showMockData
    ? (sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) / sessions.length)
        : 78)
    : (sessions.length > 0
        ? Math.round(sessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) / sessions.length)
        : '—');

  const bestScore = showMockData
    ? (sessions.length > 0 ? Math.max(...sessions.map(s => s.overallScore || 0), 92) : 92)
    : (sessions.length > 0 ? Math.max(...sessions.map(s => s.overallScore || 0)) : '—');

  const currentStreak = showMockData
    ? '7 Days'
    : (sessions.length > 0 ? `${sessions.length} Day${sessions.length > 1 ? 's' : ''}` : '0 Days');

  const firstName = user?.name?.split(' ')[0] ?? 'Alex';
  const fullName = user?.name ?? 'Alex Mercer';
  const email = user?.email ?? 'alex.mercer@mirror.ai';

  const getMetricValue = (point: { score: number; variety: number; wpm: number; fillers: number }) => {
    if (metricFilter === 'Vocal Variety') return point.variety;
    if (metricFilter === 'Pacing (WPM)') return point.wpm;
    if (metricFilter === 'Filler Words') return point.fillers;
    return point.score;
  };

  const chartData = showMockData
    ? GROWTH_DATA.map((d) => ({ date: d.date, value: getMetricValue(d) }))
    : sessions
        .slice(0, 6)
        .reverse()
        .map((s, idx) => ({
          date: s.createdAt
            ? new Date(s.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
            : `S-${idx + 1}`,
          value: getMetricValue({
            score: s.overallScore || 75,
            variety: Math.round((s.metrics?.engagementScore ?? 8) * 10),
            wpm: Math.round(s.metrics?.wpm ?? 140),
            fillers: s.metrics?.fillerWordCount ?? 0,
          }),
        }));

  const latestPoint = chartData[chartData.length - 1];
  const isScoreScale = metricFilter === 'Overall Score' || metricFilter === 'Vocal Variety';

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className={styles.page}>
      {/* ── Topbar (Greeting + Status + Profile) ────────────────── */}
      <header className={styles.topbar}>
        <div className={styles.greetingBlock}>
          <h1 className={styles.greetingTitle}>
            {getGreeting()}, {firstName}
          </h1>
          <p className={styles.greetingSub}>
            Ready to reflect, improve and grow today?
          </p>
        </div>

        <div className={styles.topbarRight}>
          <button className={styles.iconBtn} aria-label="Notifications">
            <Bell size={18} />
            <span className={styles.unreadDot} />
          </button>
          
          <div className={styles.avatarWrapper}>
            <div
              className={styles.avatarBox}
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              title="User profile & sign out"
            >
              <span className={styles.avatarInitials}>
                {firstName.substring(0, 1).toUpperCase()}
              </span>
            </div>

            {userMenuOpen && (
              <div className={styles.userPopover}>
                <div className={styles.popoverHeader}>
                  <div className={styles.popoverName}>{fullName}</div>
                  <div className={styles.popoverEmail}>{email}</div>
                </div>
                <div className={styles.popoverDivider} />
                
                {/* 1-Click Mockup / Real Data Toggle */}
                <button
                  className={styles.popoverItem}
                  onClick={() => toggleMockData()}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}
                >
                  <span>{showMockData ? 'Mockup Data: ON' : 'Mockup Data: OFF'}</span>
                  {showMockData ? <ToggleRight size={18} color="#a855f7" /> : <ToggleLeft size={18} color="#64748b" />}
                </button>

                <button
                  className={styles.popoverItem}
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/settings');
                  }}
                >
                  Studio Settings
                </button>
                <button
                  className={styles.popoverItemLogout}
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Top 4 KPI Stat Cards ───────────────────────────────── */}
      <section className={styles.statsRow} aria-label="Key Performance Indicators">
        {/* Card 1: Total Sessions */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Total Sessions</span>
            <div className={`${styles.statIcon} ${styles.iconPurple}`}>
              <Mic size={16} />
            </div>
          </div>
          <div className={styles.statValue}>{totalSessionsCount}</div>
          <div className={styles.statTrendUp}>
            {showMockData ? '+12 this month' : sessions.length > 0 ? `${sessions.length} recorded` : 'Ready to record'}
          </div>
        </div>

        {/* Card 2: Avg. Overall Score */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Avg. Overall Score</span>
            <div className={`${styles.statIcon} ${styles.iconPurpleRing}`}>
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className={styles.statValue}>{avgScore}</div>
          <div className={styles.statStatusGood}>
            {typeof avgScore === 'number' ? (avgScore >= 80 ? 'Executive' : 'Good') : 'No data yet'}
          </div>
        </div>

        {/* Card 3: Best Score */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Best Score</span>
            <div className={`${styles.statIcon} ${styles.iconGreen}`}>
              <TrendingUp size={16} />
            </div>
          </div>
          <div className={styles.statValue}>{bestScore}</div>
          <div className={styles.statDateSub}>
            {showMockData ? 'Personal Record' : sessions.length > 0 ? 'Verified' : 'No data yet'}
          </div>
        </div>

        {/* Card 4: Current Streak */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Current Streak</span>
            <div className={`${styles.statIcon} ${styles.iconAmber}`}>
              <Flame size={16} />
            </div>
          </div>
          <div className={styles.statValue}>{currentStreak}</div>
          <div className={styles.statStreakSub}>
            {sessions.length > 0 || showMockData ? 'Keep it up!' : 'Start today'}
          </div>
        </div>
      </section>

      {/* ── Start a New Session CTA Banner ─────────────────────── */}
      <section className={styles.ctaBanner}>
        {/* Ambient wave lines behind banner */}
        <div className={styles.ctaWaveLayer} />
        
        <div className={styles.ctaLeft}>
          <div className={styles.ctaMicCircle}>
            <Mic size={24} />
          </div>
          <div className={styles.ctaCopy}>
            <h2 className={styles.ctaTitle}>Start a new session</h2>
            <p className={styles.ctaDesc}>
              Record or upload your audio/video and get AI-powered feedback.
            </p>
          </div>
        </div>

        <div className={styles.ctaActions}>
          <button
            className={styles.ctaRecordBtn}
            onClick={() => navigate('/record')}
          >
            <Mic size={16} />
            <span>Record Now</span>
          </button>
          <button
            className={styles.ctaUploadBtn}
            onClick={() => navigate('/record')}
          >
            <Upload size={16} />
            <span>Upload File</span>
          </button>
        </div>
      </section>

      {/* ── Middle Two-Column Grid ─────────────────────────────── */}
      <div className={styles.twoColumnGrid}>
        {/* Left Column: Recent Sessions */}
        <section className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Recent Sessions</h2>
            <button
              className={styles.seeAllLink}
              onClick={() => navigate('/history')}
            >
              See all
            </button>
          </div>

          <div className={styles.sessionList}>
            {!showMockData && sessions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#818cf8' }}>
                  <Mic size={20} />
                </div>
                <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#ffffff', marginBottom: '4px' }}>
                  No sessions recorded yet
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.4 }}>
                  Start your first rehearsal to view real-time voice telemetry and multi-persona critiques.
                </div>
                <button
                  onClick={() => navigate('/record')}
                  style={{ padding: '8px 18px', borderRadius: '8px', background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)', border: 'none', color: '#ffffff', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Record First Session
                </button>
              </div>
            ) : (
              (sessions.length > 0
                ? sessions.slice(0, 4).map((s) => {
                    const ctxLabel = s.context?.label || 'Rehearsal';
                    const durationSec = s.durationSeconds || 120;
                    const durationStr = `${Math.floor(durationSec / 60)}:${(durationSec % 60).toString().padStart(2, '0')} min`;
                    const score = s.overallScore || 80;
                    const grade = score >= 80 ? 'Good' : score >= 70 ? 'Fair' : 'Needs work';
                    const dateStr = s.createdAt
                      ? new Date(s.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                      : 'Today';

                    let IconComponent = Briefcase;
                    let iconBg = '#6366f1';
                    if (ctxLabel.toLowerCase().includes('pitch')) {
                      IconComponent = Presentation;
                      iconBg = '#f59e0b';
                    } else if (ctxLabel.toLowerCase().includes('lecture')) {
                      IconComponent = BookOpen;
                      iconBg = '#38bdf8';
                    } else if (ctxLabel.toLowerCase().includes('meeting')) {
                      IconComponent = Users;
                      iconBg = '#f43f5e';
                    }

                    return {
                      id: s.id,
                      title: `${ctxLabel} Session`,
                      context: ctxLabel,
                      date: dateStr,
                      duration: durationStr,
                      score,
                      grade: grade as 'Good' | 'Fair' | 'Needs work',
                      icon: IconComponent,
                      iconBg,
                    };
                  })
                : RECENT_SESSIONS
              ).map((session) => {
                const Icon = session.icon;
                return (
                  <div
                    key={session.id}
                    className={styles.sessionRow}
                    onClick={() => navigate(`/report/${session.id}`)}
                  >
                    <div
                      className={styles.sessionCategoryIcon}
                      style={{ backgroundColor: session.iconBg }}
                    >
                      <Icon size={16} />
                    </div>

                    <div className={styles.sessionMeta}>
                      <div className={styles.sessionItemTitle}>{session.title}</div>
                      <div className={styles.sessionSubDetails}>
                        {session.date} • {session.duration}
                      </div>
                    </div>

                    <div className={styles.sessionScoreCol}>
                      <div className={styles.sessionScoreVal}>{session.score}</div>
                      <div
                        className={styles.sessionScoreGrade}
                        style={{ color: getGradeColor(session.grade) }}
                      >
                        {session.grade}
                      </div>
                    </div>

                    <button
                      className={styles.moreBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      aria-label="More session actions"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Your Growth Chart */}
        <section className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Your Growth</h2>
            
            <div className={styles.dropdownWrap}>
              <button
                className={styles.dropdownTrigger}
                onClick={() => setFilterOpen(!filterOpen)}
              >
                <span>{metricFilter}</span>
                <ChevronDown size={14} />
              </button>

              {filterOpen && (
                <div className={styles.dropdownMenu}>
                  {['Overall Score', 'Vocal Variety', 'Pacing (WPM)', 'Filler Words'].map((m) => (
                    <div
                      key={m}
                      className={styles.dropdownItem}
                      onClick={() => {
                        setMetricFilter(m);
                        setFilterOpen(false);
                      }}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Spline Area Chart */}
          <div className={styles.chartContainer}>
            {!showMockData && sessions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '14px', color: '#ffffff', marginBottom: '6px', fontWeight: 600 }}>Tracking your vocal growth</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto', lineHeight: 1.4 }}>
                  Complete speech sessions in the Studio to plot your progress curve and cadence improvements here.
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart
                  data={chartData}
                  margin={{ top: 20, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#475569"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#475569"
                    fontSize={11}
                    domain={isScoreScale ? [0, 100] : ['auto', 'auto']}
                    ticks={isScoreScale ? [0, 25, 50, 75, 100] : undefined}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className={styles.chartTooltip}>
                            <span className={styles.tooltipScore}>{payload[0].value}</span>
                            <span className={styles.tooltipDate}>{payload[0].payload.date}</span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#a855f7"
                    strokeWidth={2.5}
                    fill="url(#scoreGlow)"
                    dot={{ r: 4, fill: '#a855f7', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6, fill: '#6366f1', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {/* Glowing marker indicator on latest node */}
            {latestPoint && (
              <div className={styles.scorePin}>
                <span className={styles.pinValue}>{latestPoint.value}</span>
                <span className={styles.pinDate}>{latestPoint.date}</span>
              </div>
            )}
          </div>

          {/* Chart Encouragement Card */}
          <div className={styles.growthInsightBox}>
            <div className={styles.growthInsightIcon}>
              <TrendingUp size={16} />
            </div>
            <div>
              <div className={styles.growthInsightTitle}>
                {chartData.length > 0 ? 'Keep going!' : 'Ready to begin'}
              </div>
              <div className={styles.growthInsightDesc}>
                {showMockData ? (
                  <>You&apos;re improving consistently. Your scores have grown by <span className={styles.boldWhite}>18%</span> this month.</>
                ) : sessions.length > 0 ? (
                  <>Latest {metricFilter.toLowerCase()}: <span className={styles.boldWhite}>{latestPoint?.value}</span> across {sessions.length} session{sessions.length > 1 ? 's' : ''}.</>
                ) : (
                  <>Record your first session to unlock trend insights.</>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ── Bottom Full-Width Banner: Suggested Focus Area ─────── */}
      <section className={styles.suggestedFocusCard}>
        <div className={styles.focusLeft}>
          <div className={styles.focusIconWrap}>
            <Target size={20} />
          </div>
          <div>
            <h3 className={styles.focusTitle}>Suggested focus area</h3>
            <p className={styles.focusDesc}>
              {showMockData
                ? 'Work on reducing filler words. You used 18% more filler words in your last session compared to your previous one.'
                : sessions[0]?.topImprovementArea ?? 'Complete a recording to receive a personalized coaching focus area.'}
            </p>
          </div>
        </div>

        <button
          className={styles.viewInsightsBtn}
          onClick={() => navigate('/progress')}
        >
          View Insights
        </button>
      </section>
    </div>
  );
}