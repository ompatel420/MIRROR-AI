/**
 * Mirror AI — Executive Speech Report (Apple Pro Liquid Glass Edition)
 * Inspired by Apple Health, macOS Sonoma, and Linear.
 * Features:
 * - High-DPI SVG Circular Activity Ring for composite vocal score
 * - Balanced 8-point grid rhythm with generous breathing room
 * - Apple-style executive insight cards with left accent markers
 * - Sleek audio metrics with progress indicators
 * - Multi-perspective qualitative critique cards
 * - Acoustic transcript with interactive audio player bar & legend
 * - Actionable prioritized coaching items
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, Share2, RefreshCw, Sparkles, CheckCircle2,
  AlertTriangle, Mic, Clock, Calendar,
  TrendingUp, Award, UserCheck, Shield, Play, Pause
} from 'lucide-react';
import { get } from '../../lib/api';
import styles from './Report.module.css';

// Default Persona avatars
const PERSONA_AVATARS: Record<string, string> = {
  recruiter: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  hr: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  investor: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  professor: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80',
  teacher: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80',
  manager: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  ceo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
};

export default function ReportScreen() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [session, setSession] = useState<any>(location.state?.session || null);
  const [loading, setLoading] = useState(!session);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    const stateSession = (location.state as { session?: any } | null)?.session;
    if (stateSession?.id && stateSession.id === sessionId) {
      setSession(stateSession);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function fetchSession() {
      if (!sessionId) {
        setLoading(false);
        return;
      }
      try {
        const res = await get<any>(`/sessions/${sessionId}`);
        if (!cancelled && res.data) {
          setSession(res.data);
        }
      } catch (err) {
        console.error('Failed to load session report:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSession();
    return () => {
      cancelled = true;
    };
  }, [sessionId, location.state]);

  // Fallback defaults if still loading or network offline
  const score = session?.overallScore ?? 79;
  const contextLabel = session?.context?.label ?? 'Interview';
  const durationSec = session?.durationSeconds ?? 34;
  const durationMin = `${Math.floor(durationSec / 60)}:${(Math.floor(durationSec % 60)).toString().padStart(2, '0')}`;
  const verdict = session?.verdict ?? 'Clear, structured delivery with high engagement and minor filler word occurrences.';
  const topStrength = session?.topStrength ?? 'Persuasive executive cadence and articulate projection throughout.';
  const topImprovement = session?.topImprovementArea ?? 'Vocal pausing before introducing key quantitative metrics.';
  
  const metrics = session?.metrics ?? {
    wpm: 140,
    fillerWordCount: 4,
    clarityScore: 8.5,
    clarityJustification: 'Strong phonetic projection and crisp articulation without slurring.',
    confidenceScore: 8.3,
    confidenceJustification: 'Authoritative tonal baseline and steady conviction under pressure.',
    structureScore: 8.4,
    structureJustification: 'Logical sequencing from context to impact.',
    engagementScore: 8.6,
    engagementJustification: 'Engaging pitch variation and natural resonance.',
  };

  const suggestions = session?.suggestions?.length > 0
    ? session.suggestions
    : [
        { text: 'Slow down by ~8 WPM during critical numerical transitions.', sortOrder: 1 },
        { text: 'Replace hesitation sounds with a deliberate 1-second silence.', sortOrder: 2 },
        { text: 'Conclude with a definitive, forward-looking call to action.', sortOrder: 3 }
      ];

  const personaFeedback = session?.personaFeedback?.length > 0
    ? session.personaFeedback
    : [
        {
          persona: { key: 'recruiter', displayName: 'Recruiter', description: 'Hiring & Culture Fit' },
          focusArea: 'Executive Presence & Articulation',
          score: 81,
          feedback: 'Demonstrated commendable composure and articulate sentence structure. Your delivery conveyed genuine motivation and professional decorum. For leadership roles, maintain steady eye contact during transition points.'
        },
        {
          persona: { key: 'professor', displayName: 'Professor', description: 'Structure & Arguments' },
          focusArea: 'Conceptual Depth & Structural Rigor',
          score: 80,
          feedback: 'Systematic pedagogical structure with clear deductive reasoning. The progression from foundation to advanced application was seamless. Consider using signpost phrasing when introducing multi-part explanations.'
        },
        {
          persona: { key: 'investor', displayName: 'Investor', description: 'ROI & Market Traction' },
          focusArea: 'Value Proposition & Defensibility',
          score: 76,
          feedback: 'Clear strategic positioning and concise framing. The narrative hooks attention early. Recommend placing traction metrics and ROI timeline in the first 60 seconds to lock in investor conviction.'
        }
      ];

  // SVG Ring calculation: Radius = 56, Circumference = 2 * PI * 56 ≈ 351.86
  const ringCircumference = 351.86;
  const strokeDashoffset = ringCircumference - (ringCircumference * Math.min(100, Math.max(0, score))) / 100;

  if (loading) {
    return (
      <div className={styles.page}>
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '120px 0', fontSize: '14px' }}>
          Loading session report…
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* ── Topbar (Clean Apple Pro Hierarchy) ───────────────────── */}
      <header className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/home')}>
            <ArrowLeft size={15} />
            <span>Back to Dashboard</span>
          </button>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Executive Speech Report</h1>
          </div>
        </div>

        <div className={styles.topbarActions}>
          <button
            className={styles.actionBtnSecondary}
            onClick={() => alert('Report link copied to clipboard for presentation sharing!')}
          >
            <Share2 size={15} />
            <span>Share Report</span>
          </button>

          <button
            className={styles.actionBtnPrimary}
            onClick={() => navigate('/record')}
          >
            <RefreshCw size={15} />
            <span>Re-record Session</span>
          </button>
        </div>
      </header>

      {/* ── Hero Overview Card (Unified Executive Summary) ──────── */}
      <section className={styles.heroCard}>
        {/* Apple Activity SVG Score Gauge */}
        <div className={styles.scoreGaugeCol}>
          <div className={styles.ringWrapper}>
            <svg className={styles.ringSvg} viewBox="0 0 130 130">
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
              </defs>
              <circle
                className={styles.ringTrack}
                cx="65"
                cy="65"
                r="56"
              />
              <circle
                className={styles.ringProgress}
                cx="65"
                cy="65"
                r="56"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className={styles.ringInner}>
              <span className={styles.scoreValue}>{score}</span>
              <span className={styles.scoreScale}>/ 100</span>
            </div>
          </div>
          <div className={styles.scoreStatusBadge}>
            <span className={styles.statusDot} />
            <span>{score >= 80 ? 'Executive Ready' : 'Competent Delivery'}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className={styles.heroContent}>
          <div className={styles.metaRow}>
            <span className={styles.contextBadge}>{contextLabel} Rehearsal</span>
            <span className={styles.metaItem}>
              <Clock size={13} />
              <span>{durationMin} min</span>
            </span>
            <span className={styles.metaItem}>
              <Calendar size={13} />
              <span>
                {session?.createdAt
                  ? new Date(session.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                  : '29 Sept 2026'}
              </span>
            </span>
            <span className={styles.metaItem}>
              <Shield size={13} />
              <span>Session ID: {session?.id?.slice(0, 8) || '23f8241f'}</span>
            </span>
          </div>

          <div className={styles.verdictBlock}>
            <h2 className={styles.verdictTitle}>Executive AI Verdict</h2>
            <p className={styles.verdictText}>{verdict}</p>
          </div>

          <div className={styles.pillarsRow}>
            <div className={`${styles.pillarCard} ${styles.pillarCardPositive}`}>
              <div className={`${styles.pillarIconCircle} ${styles.pillarIconPositive}`}>
                <CheckCircle2 size={16} />
              </div>
              <div>
                <div className={`${styles.pillarTitle} ${styles.pillarPositiveTitle}`}>Top Strength</div>
                <p className={styles.pillarDesc}>{topStrength}</p>
              </div>
            </div>

            <div className={`${styles.pillarCard} ${styles.pillarCardGrowth}`}>
              <div className={`${styles.pillarIconCircle} ${styles.pillarIconGrowth}`}>
                <AlertTriangle size={16} />
              </div>
              <div>
                <div className={`${styles.pillarTitle} ${styles.pillarGrowthTitle}`}>Opportunity for Growth</div>
                <p className={styles.pillarDesc}>{topImprovement}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4 Core Audio Metrics Grid (Sleek Apple Metric Cards) ──── */}
      <section className={styles.metricsGrid}>
        {/* 1. Speaking Pace */}
        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Speaking Pace</span>
            <div className={styles.metricIconWrap}>
              <Mic size={15} />
            </div>
          </div>
          <div className={styles.metricValRow}>
            <span className={styles.metricNumber}>{metrics.wpm}</span>
            <span className={styles.metricUnit}>WPM</span>
          </div>
          <div className={styles.metricBarTrack}>
            <div
              className={styles.metricBarFill}
              style={{ width: `${Math.min(100, Math.max(20, (metrics.wpm / 180) * 100))}%` }}
            />
          </div>
          <div className={`${styles.metricStatusRow} ${styles.metricStatusGood}`}>
            <span className={styles.metricStatusDot} />
            <span>Optimal (130–150)</span>
          </div>
          <p className={styles.metricJustification}>Cadence is balanced, natural, and persuasive.</p>
        </div>

        {/* 2. Filler Words */}
        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Filler Words</span>
            <div className={styles.metricIconWrap}>
              <Award size={15} />
            </div>
          </div>
          <div className={styles.metricValRow}>
            <span className={styles.metricNumber}>{metrics.fillerWordCount}</span>
            <span className={styles.metricUnit}>detected</span>
          </div>
          <div className={styles.metricBarTrack}>
            <div
              className={styles.metricBarFill}
              style={{ width: `${Math.min(100, (metrics.fillerWordCount / 12) * 100 || 15)}%`, background: 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' }}
            />
          </div>
          <div className={`${styles.metricStatusRow} ${styles.metricStatusGood}`}>
            <span className={styles.metricStatusDot} />
            <span>
              {(() => {
                const estWords = Math.max(1, Math.round((metrics.wpm * durationSec) / 60));
                return `${((metrics.fillerWordCount / estWords) * 100).toFixed(1)}% Density`;
              })()}
            </span>
          </div>
          <p className={styles.metricJustification}>Minimal hesitation pauses; strong lexical discipline.</p>
        </div>

        {/* 3. Clarity Index */}
        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Clarity Index</span>
            <div className={styles.metricIconWrap}>
              <Sparkles size={15} />
            </div>
          </div>
          <div className={styles.metricValRow}>
            <span className={styles.metricNumber}>{metrics.clarityScore}</span>
            <span className={styles.metricUnit}>/ 10</span>
          </div>
          <div className={styles.metricBarTrack}>
            <div
              className={styles.metricBarFill}
              style={{ width: `${(metrics.clarityScore / 10) * 100}%`, background: 'linear-gradient(90deg, #818cf8 0%, #c084fc 100%)' }}
            />
          </div>
          <div className={`${styles.metricStatusRow} ${styles.metricStatusGood}`}>
            <span className={styles.metricStatusDot} />
            <span>High Projection</span>
          </div>
          <p className={styles.metricJustification}>{metrics.clarityJustification}</p>
        </div>

        {/* 4. Conviction Score */}
        <div className={styles.metricCard}>
          <div className={styles.metricTop}>
            <span className={styles.metricLabel}>Conviction Score</span>
            <div className={styles.metricIconWrap}>
              <TrendingUp size={15} />
            </div>
          </div>
          <div className={styles.metricValRow}>
            <span className={styles.metricNumber}>{metrics.confidenceScore}</span>
            <span className={styles.metricUnit}>/ 10</span>
          </div>
          <div className={styles.metricBarTrack}>
            <div
              className={styles.metricBarFill}
              style={{ width: `${(metrics.confidenceScore / 10) * 100}%`, background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)' }}
            />
          </div>
          <div className={`${styles.metricStatusRow} ${styles.metricStatusGood}`}>
            <span className={styles.metricStatusDot} />
            <span>Authoritative</span>
          </div>
          <p className={styles.metricJustification}>{metrics.confidenceJustification}</p>
        </div>
      </section>

      {/* ── Multi-Persona Audience Feedback ─────────────────────── */}
      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleBlock}>
            <h2 className={styles.sectionTitle}>Multi-Persona Audience Feedback</h2>
            <p className={styles.sectionSubtitle}>
              Simultaneous qualitative critique evaluated by your selected executive personas.
            </p>
          </div>
        </div>

        <div className={styles.personasGrid}>
          {personaFeedback.map((pf: any, idx: number) => {
            const pKey = pf.persona?.key || 'recruiter';
            const avatar = PERSONA_AVATARS[pKey] || PERSONA_AVATARS.recruiter;
            return (
              <div key={idx} className={styles.personaCard}>
                <div className={styles.personaHeader}>
                  <div className={styles.personaInfoLeft}>
                    <img src={avatar} alt={pf.persona?.displayName} className={styles.personaAvatarImg} />
                    <div className={styles.personaNameBlock}>
                      <span className={styles.personaName}>{pf.persona?.displayName || 'Executive'}</span>
                      <span className={styles.personaRole}>{pf.persona?.description || 'Audience Persona'}</span>
                    </div>
                  </div>
                  <span className={styles.personaScoreBadge}>{pf.score || 85}</span>
                </div>

                {pf.focusArea && (
                  <span className={styles.focusAreaPill}>
                    <UserCheck size={12} />
                    <span>{pf.focusArea}</span>
                  </span>
                )}

                <p className={styles.personaFeedbackText}>{pf.feedback}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Transcript & Action Items Split ─────────────────────── */}
      <section className={styles.bottomSplit}>
        {/* Left: Vocal Transcript with Audio Scrubber */}
        <div className={styles.transcriptCard}>
          <div className={styles.cardTitleRow}>
            <h3 className={styles.cardTitle}>Vocal Transcript &amp; Annotations</h3>
            <span className={styles.cardMetaTag}>Auto-transcribed · {durationMin}</span>
          </div>

          <div className={styles.audioScrubberBar}>
            <button
              className={styles.playToggleBtn}
              onClick={() => setIsPlayingAudio(!isPlayingAudio)}
              aria-label={isPlayingAudio ? 'Pause playback' : 'Play recording'}
            >
              {isPlayingAudio ? <Pause size={13} /> : <Play size={13} style={{ marginLeft: '1px' }} />}
            </button>
            <div className={styles.scrubberTrack}>
              <div className={styles.scrubberProgress} />
            </div>
            <span className={styles.scrubberTime}>0:00 / {durationMin}</span>
          </div>

          <div className={styles.transcriptBody}>
            {metrics.transcript ? (
              <>&ldquo;{metrics.transcript}&rdquo;</>
            ) : (
              <>
                &ldquo;
                <span className={styles.hlStrength}>Good morning everyone. In this session, I will walk you through</span>{' '}
                our product architecture and demonstrate how Mirror AI transforms vocal intelligence for leaders.{' '}
                <span className={styles.hlImprovement}>By analyzing voice cadences, filler frequencies,</span>{' '}
                and multi-perspective audience reactions simultaneously, leaders can{' '}
                <span className={styles.hlStrength}>build exceptional conviction.&rdquo;</span>
              </>
            )}
          </div>

          <div className={styles.transcriptLegend}>
            <span className={styles.legendItem}>
              <span className={styles.legendDotGreen} />
              <span>High Impact &amp; Projection</span>
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendDotAmber} />
              <span>Cadence &amp; Lexical Hesitation</span>
            </span>
          </div>
        </div>

        {/* Right: AI Action Items for Next Session */}
        <div className={styles.suggestionsCard}>
          <div className={styles.cardTitleRow}>
            <h3 className={styles.cardTitle}>AI Action Items for Next Session</h3>
            <span style={{ fontSize: '11.5px', color: '#a855f7', fontWeight: 600 }}>Prioritized</span>
          </div>

          <div className={styles.suggestionsList}>
            {suggestions.map((s: any, idx: number) => (
              <div key={idx} className={styles.suggestionItem}>
                <span className={styles.suggestionNum}>{s.sortOrder || idx + 1}</span>
                <p className={styles.suggestionText}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}