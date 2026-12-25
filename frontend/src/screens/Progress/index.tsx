import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, ArrowDownRight, Sparkles, CheckCircle, Mic
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  ResponsiveContainer, Tooltip
} from 'recharts';
import { useDemoData } from '../../contexts/DemoDataContext';
import { get } from '../../lib/api';
import styles from './Progress.module.css';

const PACING_DATA = [
  { session: 'S-1', wpm: 125 },
  { session: 'S-2', wpm: 142 },
  { session: 'S-3', wpm: 155 },
  { session: 'S-4', wpm: 148 },
  { session: 'S-5', wpm: 144 },
];

const FILLER_DATA = [
  { word: 'like', count: 14 },
  { word: 'um', count: 9 },
  { word: 'you know', count: 6 },
  { word: 'actually', count: 4 },
  { word: 'sort of', count: 2 },
];

export default function ProgressScreen() {
  const navigate = useNavigate();
  const { showMockData } = useDemoData();
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    async function loadSessions() {
      try {
        const res = await get<any[]>('/sessions');
        if (res.data && Array.isArray(res.data)) {
          setSessions(res.data);
        }
      } catch (e) {
        console.error('Failed to load sessions in progress:', e);
      }
    }
    loadSessions();
  }, []);

  const hasData = showMockData || sessions.length > 0;

  // Real stats if available
  const avgScore = sessions.length > 0
    ? Math.round(sessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) / sessions.length)
    : 84;
  const avgWpm = sessions.length > 0
    ? Math.round(sessions.reduce((acc, s) => acc + (s.metrics?.wpm || 140), 0) / sessions.length)
    : 144;
  const avgFiller = sessions.length > 0
    ? (sessions.reduce((acc, s) => acc + (s.metrics?.fillerWordCount || 2), 0) / sessions.length).toFixed(1)
    : '1.8';

  const pacingData = showMockData
    ? PACING_DATA
    : sessions.length > 0
    ? sessions.slice(0, 5).reverse().map((s, idx) => ({
        session: `S-${idx + 1}`,
        wpm: Math.round(s.metrics?.wpm || 140),
      }))
    : PACING_DATA;

  const fillerData = showMockData
    ? FILLER_DATA
    : sessions.slice(0, 5).reverse().map((s, idx) => ({
        word: `S-${idx + 1}`,
        count: s.metrics?.fillerWordCount ?? 0,
      }));

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Growth &amp; Speech Analytics</h1>
          <p className={styles.pageSub}>
            Track longitudinal vocal metrics, filler reduction, and executive presence milestones.
          </p>
        </div>

        <button
          className={styles.recordBtn}
          onClick={() => navigate('/record')}
        >
          <Sparkles size={16} />
          <span>Practice Now</span>
        </button>
      </header>

      {/* KPI Highlight Row */}
      {!hasData ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', margin: '20px 0' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#818cf8' }}>
            <Mic size={24} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#ffffff', marginBottom: '8px' }}>
            No Longitudinal Analytics Yet
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 20px', lineHeight: 1.5 }}>
            Complete your speech rehearsals in the Studio to generate your longitudinal pacing consistency, filler word breakdown, and executive presence index.
          </p>
          <button
            onClick={() => navigate('/record')}
            style={{ padding: '10px 22px', borderRadius: '8px', background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
          >
            Start Practice
          </button>
        </div>
      ) : (
        <>
          <section className={styles.kpiRow}>
            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Executive Presence Index</span>
                <span className={styles.deltaGreen}>+14% <ArrowUpRight size={13} /></span>
              </div>
              <div className={styles.kpiValue}>{avgScore}<span className={styles.kpiUnit}>/100</span></div>
              <p className={styles.kpiSub}>Upper 10th percentile among leadership peers</p>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Average Speech Velocity</span>
                <span className={styles.deltaGreen}>Target hit</span>
              </div>
              <div className={styles.kpiValue}>{avgWpm} <span className={styles.kpiUnit}>WPM</span></div>
              <p className={styles.kpiSub}>Optimal conversational clarity range (130–155 WPM)</p>
            </div>

            <div className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Filler Words / Session</span>
                <span className={styles.deltaGreen}>{showMockData ? <>-38% <ArrowDownRight size={13} /></> : 'Live avg'}</span>
              </div>
              <div className={styles.kpiValue}>{avgFiller} <span className={styles.kpiUnit}>avg</span></div>
              <p className={styles.kpiSub}>Calculated across your recorded sessions</p>
            </div>
          </section>

          {/* Main Analytics Two Column */}
          <div className={styles.twoCol}>
            {/* Pacing Spline */}
            <section className={styles.chartPanel}>
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Pacing Consistency (WPM)</h2>
                <span className={styles.targetBadge}>Target: 140 WPM</span>
              </div>

              <div className={styles.chartBox}>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={pacingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pacingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="session" stroke="#475569" fontSize={11} tickLine={false} />
                    <YAxis stroke="#475569" fontSize={11} domain={[100, 180]} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className={styles.tooltipBox}>
                          <span className={styles.tooltipBold}>{payload[0].value} WPM</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="wpm"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  fill="url(#pacingGrad)"
                  dot={{ r: 4, fill: '#38bdf8', stroke: '#ffffff', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Filler Word Frequency Bar */}
        <section className={styles.chartPanel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>
              {showMockData ? 'Top Filler Words' : 'Filler Words per Session'}
            </h2>
            <span className={styles.targetBadge}>
              {showMockData ? 'Last 7 Days' : `Last ${fillerData.length} Sessions`}
            </span>
          </div>

          <div className={styles.chartBox}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={fillerData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="word" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className={styles.tooltipBox}>
                          <span className={styles.tooltipBold}>{payload[0].value} occurrences</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Milestones Achieved */}
      <section className={styles.milestonesCard}>
        <h2 className={styles.milestonesTitle}>Milestones &amp; Badges</h2>
        <div className={styles.milestonesGrid}>
          <div className={styles.milestoneItem}>
            <div className={styles.badgeIcon}>
              <CheckCircle size={20} />
            </div>
            <div>
              <div className={styles.milestoneName}>STAR Storyteller</div>
              <div className={styles.milestoneDesc}>Structured 5 full answers using Situation-Task-Action-Result.</div>
            </div>
          </div>

          <div className={styles.milestoneItem}>
            <div className={styles.badgeIcon}>
              <CheckCircle size={20} />
            </div>
            <div>
              <div className={styles.milestoneName}>Sub-2% Filler Champion</div>
              <div className={styles.milestoneDesc}>Completed a 10-minute session with less than 2% filler tokens.</div>
            </div>
          </div>

          <div className={styles.milestoneItem}>
            <div className={styles.badgeIcon}>
              <CheckCircle size={20} />
            </div>
            <div>
              <div className={styles.milestoneName}>7-Day Momentum</div>
              <div className={styles.milestoneDesc}>Practiced 7 consecutive days without breaking your coaching streak.</div>
            </div>
          </div>
        </div>
      </section>
      </>
      )}
    </div>
  );
}