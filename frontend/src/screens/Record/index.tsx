/**
 * Mirror AI — Record Screen (Masterpiece Pro Studio)
 * Matches record.png with pixel-perfect fidelity:
 * - Studio Topbar (Title, How it works, Notifications, Profile)
 * - Main Studio Card (Audio/Video segmented switch, Live timer, Symmetric high-DPI waveform,
 *   Input level badge, Pause / Stop / Mark moment controls, coaching tip)
 * - Session Details & Recording Tips right panels
 * - 1. Choose a context (Interview, Pitch, Lecture, Meeting, Podcast, Custom)
 * - 2. Select personas (Recruiter, Investor, Professor, Manager, Add more)
 * - Full-width "Finish & Analyze" Hero Action Bar
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mic, Video, Pause, Play, Square, Flag,
  HelpCircle, Bell, ChevronRight, Calendar,
  Clock, Activity, Sparkles, Plus, Check,
  Briefcase, TrendingUp, GraduationCap, Users,
  Headphones, Lightbulb, UserCheck, Volume2
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { post } from '../../lib/api';
import styles from './Record.module.css';

// Context options
const CONTEXTS = [
  { id: 'interview', label: 'Interview', icon: Briefcase },
  { id: 'pitch',     label: 'Pitch',     icon: TrendingUp },
  { id: 'lecture',   label: 'Lecture',   icon: GraduationCap },
  { id: 'meeting',   label: 'Meeting',   icon: Users },
  { id: 'podcast',   label: 'Podcast',   icon: Headphones },
  { id: 'custom',    label: 'Custom',    icon: Plus },
];

// Persona options with high-quality avatar images
const PERSONAS = [
  {
    id: 'recruiter',
    name: 'Recruiter',
    role: 'Hiring & Culture Fit',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'investor',
    name: 'Investor',
    role: 'ROI, Market & Clarity',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'professor',
    name: 'Professor',
    role: 'Structure & Arguments',
    avatar: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'manager',
    name: 'Manager',
    role: 'Execution & Leadership',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
];

export default function RecordScreen() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  // Mode: audio vs video
  const [mediaMode, setMediaMode] = useState<'audio' | 'video'>('audio');
  
  // Recording state: idle | recording | paused
  const [recordState, setRecordState] = useState<'recording' | 'paused' | 'idle'>('idle');
  const [seconds, setSeconds] = useState(0); // starts at 00:00 when idle
  const [momentsCount, setMomentsCount] = useState(0);
  const [momentToast, setMomentToast] = useState(false);

  // Workflow selections
  const [selectedContext, setSelectedContext] = useState('interview');
  const [selectedPersonas, setSelectedPersonas] = useState<string[]>(['recruiter', 'investor', 'professor']);

  // Quality selector
  const [audioQuality, setAudioQuality] = useState('High');

  // Video feed ref
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const firstName = user?.name?.split(' ')[0] ?? 'Alex';

  // Timer loop
  useEffect(() => {
    if (recordState !== 'recording') return;
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [recordState]);

  // Waveform canvas animation (High-DPI Retina Symmetric Waveform)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Retina resolution scaling
    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.parentElement?.clientWidth || 700;
    const displayHeight = 110;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    ctx.scale(dpr, dpr);

    let animId: number;
    let phase = 0;

    const bars = 52;
    const barWidth = 3.5;
    const gap = (displayWidth - bars * barWidth) / (bars - 1);

    const render = () => {
      ctx.clearRect(0, 0, displayWidth, displayHeight);
      const isLive = recordState === 'recording';

      for (let i = 0; i < bars; i++) {
        // Compute symmetric audio amplitude curve (tall in center, tapering to sides)
        const distFromCenter = Math.abs(i - bars / 2) / (bars / 2);
        const envelope = Math.pow(1 - distFromCenter, 1.25);
        
        // Organic sinusoidal oscillations for simulated voice frequencies
        const oscillation = isLive
          ? Math.sin(phase + i * 0.24) * 0.28 + Math.cos(phase * 1.8 + i * 0.16) * 0.22
          : 0.05;
        
        const normH = Math.max(0.08, envelope * (0.55 + oscillation));
        const barHeight = Math.max(6, normH * (displayHeight * 0.88));

        const x = i * (barWidth + gap);
        const y = (displayHeight - barHeight) / 2;

        // Gradient styling
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (i >= 18 && i <= 34) {
          grad.addColorStop(0, '#c084fc');
          grad.addColorStop(0.5, '#818cf8');
          grad.addColorStop(1, '#a855f7');
        } else {
          grad.addColorStop(0, '#6366f1');
          grad.addColorStop(1, '#38bdf8');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      if (isLive) phase += 0.07;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [recordState]);

  // Webcam stream when in video mode
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (mediaMode === 'video') {
      navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          // Graceful fallback
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [mediaMode]);

  // Format seconds to MM:SS
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleTogglePersona = (id: string) => {
    if (selectedPersonas.includes(id)) {
      if (selectedPersonas.length > 1) {
        setSelectedPersonas(prev => prev.filter(p => p !== id));
      }
    } else {
      if (selectedPersonas.length < 3) {
        setSelectedPersonas(prev => [...prev, id]);
      }
    }
  };

  const handleMarkMoment = () => {
    setMomentsCount(prev => prev + 1);
    setMomentToast(true);
    setTimeout(() => setMomentToast(false), 2000);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFinishAndAnalyze = async () => {
    if (recordState === 'idle' && seconds === 0) {
      alert('Please start recording by clicking the Start button first.');
      return;
    }
    setRecordState('idle');
    setIsSubmitting(true);
    try {
      const res = await post<any>('/sessions', {
        contextKey: selectedContext,
        personaKeys: selectedPersonas,
        durationSeconds: Math.max(15, seconds),
        mediaMode,
      });

      if (res.data) {
        navigate(`/report/${res.data.id}`, {
          state: {
            session: res.data,
            context: selectedContext,
            personas: selectedPersonas,
            duration: Math.max(15, seconds),
            mediaMode,
          }
        });
        return;
      }

      if (res.error && res.error.code !== 'NETWORK_ERROR') {
        alert(res.error.message || 'Unable to save session.');
        return;
      }
    } catch (e) {
      console.error('Session creation error:', e);
    } finally {
      setIsSubmitting(false);
    }

    // Fallback if offline
    navigate('/report/s-1', {
      state: {
        context: selectedContext,
        personas: selectedPersonas,
        duration: Math.max(15, seconds),
        mediaMode,
      }
    });
  };

  return (
    <div className={styles.page}>
      {/* ── Studio Topbar ────────────────────────────────────────── */}
      <header className={styles.topbar}>
        <div className={styles.titleBlock}>
          <h1 className={styles.pageTitle}>Record a new session</h1>
          <p className={styles.pageSub}>
            Share your thoughts, we&apos;ll give you every perspective.
          </p>
        </div>

        <div className={styles.topbarRight}>
          <button className={styles.helpLink} onClick={() => alert('Mirror AI evaluates vocal rhythm, filler words, clarity, and posture across multiple specialized personas.')}>
            <HelpCircle size={16} />
            <span>How it works?</span>
          </button>
          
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
                  <div className={styles.popoverName}>{user?.name || 'Alex Mercer'}</div>
                  <div className={styles.popoverEmail}>{user?.email || 'alex.mercer@mirror.ai'}</div>
                </div>
                <div className={styles.popoverDivider} />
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

      {/* ── Main Studio Grid (Studio Pod on left, details on right) ── */}
      <div className={styles.studioGrid}>
        
        {/* Large Left Studio Pod */}
        <section className={styles.mainStudioCard}>
          {/* Segmented Audio / Video Switcher */}
          <div className={styles.segmentContainer}>
            <button
              className={`${styles.segmentBtn} ${mediaMode === 'audio' ? styles.segmentActive : ''}`}
              onClick={() => setMediaMode('audio')}
            >
              <Mic size={16} />
              <span>Audio</span>
            </button>
            <button
              className={`${styles.segmentBtn} ${mediaMode === 'video' ? styles.segmentActive : ''}`}
              onClick={() => setMediaMode('video')}
            >
              <Video size={16} />
              <span>Video</span>
            </button>
          </div>

          {/* Recording Mode Content */}
          {mediaMode === 'audio' ? (
            <div className={styles.audioStage}>
              {/* Pulsing Beacon & Label */}
              <div className={styles.recordStatusRow}>
                <span className={`${styles.recordDot} ${recordState === 'recording' ? styles.dotPulsing : ''}`} />
                <span className={styles.recordStatusText}>
                  {recordState === 'recording' ? 'Recording' : recordState === 'paused' ? 'Paused' : 'Ready to record'}
                </span>
              </div>

              {/* Large Digital Timer */}
              <div className={styles.timerDisplay}>
                {formatTime(seconds)}
              </div>

              {/* Symmetric Reactive Soundwave Canvas */}
              <div className={styles.waveformWrap}>
                <canvas
                  ref={canvasRef}
                  className={styles.waveformCanvas}
                />
              </div>

              {/* Input Level Badge */}
              <div className={styles.inputLevelBadge}>
                <Activity size={14} className={styles.emeraldIcon} />
                <span>Good input level</span>
              </div>

              {/* Control Actions Row (Pause / Start or Stop / Mark) */}
              <div className={styles.controlsRow}>
                <button
                  className={`${styles.sideControlBtn} ${recordState === 'idle' ? styles.sideControlDisabled : ''}`}
                  onClick={() => {
                    if (recordState === 'recording') setRecordState('paused');
                    else if (recordState === 'paused') setRecordState('recording');
                  }}
                  disabled={recordState === 'idle'}
                  aria-label={recordState === 'recording' ? 'Pause' : 'Resume'}
                >
                  <div className={styles.controlIconCircle}>
                    {recordState === 'paused' ? <Play size={18} /> : <Pause size={18} />}
                  </div>
                  <span className={styles.controlLabel}>
                    {recordState === 'paused' ? 'Resume' : 'Pause'}
                  </span>
                </button>

                {/* Primary Start / Stop Circle */}
                {recordState === 'idle' ? (
                  <button
                    className={styles.mainStartBtn}
                    onClick={() => setRecordState('recording')}
                    aria-label="Start recording"
                  >
                    <div className={styles.startInnerAura}>
                      <Play size={24} className={styles.startPlayGlyph} />
                    </div>
                    <span className={styles.startTextLabel}>Start</span>
                  </button>
                ) : (
                  <button
                    className={styles.mainStopBtn}
                    onClick={() => {
                      setRecordState('idle');
                      handleFinishAndAnalyze();
                    }}
                    aria-label="Stop recording"
                  >
                    <div className={styles.stopInnerAura}>
                      <Square size={20} className={styles.stopSquareGlyph} />
                    </div>
                    <span className={styles.stopTextLabel}>Stop</span>
                  </button>
                )}

                {/* Mark Moment Bookmark */}
                <button
                  className={`${styles.sideControlBtn} ${recordState === 'idle' ? styles.sideControlDisabled : ''}`}
                  onClick={handleMarkMoment}
                  disabled={recordState === 'idle'}
                  aria-label="Mark moment"
                >
                  <div className={styles.controlIconCircle}>
                    <Flag size={18} />
                  </div>
                  <span className={styles.controlLabel}>
                    {momentsCount > 0 ? `Marked (${momentsCount})` : 'Mark moment'}
                  </span>
                </button>
              </div>

              {momentToast && (
                <div className={styles.toastMoment}>
                  Moment timestamped at {formatTime(seconds)}
                </div>
              )}
            </div>
          ) : (
            /* Video Mode Presenter Viewfinder */
            <div className={styles.videoStage}>
              <div className={styles.videoViewport}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={styles.videoElement}
                />
                
                {/* Facial alignment reticle */}
                <div className={styles.faceReticle}>
                  <div className={styles.reticleCrosshair} />
                  <span className={styles.reticleBadge}>Eye-level aligned</span>
                </div>

                {/* Overlaid timer pill */}
                <div className={styles.videoStatusOverlay}>
                  <span className={`${styles.recordDot} ${recordState === 'recording' ? styles.dotPulsing : ''}`} />
                  <span className={styles.videoTimerText}>{formatTime(seconds)}</span>
                </div>
              </div>

              {/* Controls inside video mode */}
              <div className={styles.controlsRow}>
                <button
                  className={`${styles.sideControlBtn} ${recordState === 'idle' ? styles.sideControlDisabled : ''}`}
                  onClick={() => {
                    if (recordState === 'recording') setRecordState('paused');
                    else if (recordState === 'paused') setRecordState('recording');
                  }}
                  disabled={recordState === 'idle'}
                  aria-label={recordState === 'recording' ? 'Pause' : 'Resume'}
                >
                  <div className={styles.controlIconCircle}>
                    {recordState === 'paused' ? <Play size={18} /> : <Pause size={18} />}
                  </div>
                  <span className={styles.controlLabel}>
                    {recordState === 'paused' ? 'Resume' : 'Pause'}
                  </span>
                </button>

                {recordState === 'idle' ? (
                  <button
                    className={styles.mainStartBtn}
                    onClick={() => setRecordState('recording')}
                    aria-label="Start recording"
                  >
                    <div className={styles.startInnerAura}>
                      <Play size={24} className={styles.startPlayGlyph} />
                    </div>
                    <span className={styles.startTextLabel}>Start</span>
                  </button>
                ) : (
                  <button
                    className={styles.mainStopBtn}
                    onClick={() => {
                      setRecordState('idle');
                      handleFinishAndAnalyze();
                    }}
                    aria-label="Stop recording"
                  >
                    <div className={styles.stopInnerAura}>
                      <Square size={20} className={styles.stopSquareGlyph} />
                    </div>
                    <span className={styles.stopTextLabel}>Stop</span>
                  </button>
                )}

                <button
                  className={`${styles.sideControlBtn} ${recordState === 'idle' ? styles.sideControlDisabled : ''}`}
                  onClick={handleMarkMoment}
                  disabled={recordState === 'idle'}
                  aria-label="Mark moment"
                >
                  <div className={styles.controlIconCircle}>
                    <Flag size={18} />
                  </div>
                  <span className={styles.controlLabel}>
                    {momentsCount > 0 ? `Marked (${momentsCount})` : 'Mark moment'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Coaching Tip at bottom of Studio Card */}
          <div className={styles.cardBottomTip}>
            <Lightbulb size={15} className={styles.tipIcon} />
            <span className={styles.tipText}>
              Tip: Speak clearly and at your natural pace for the best results.
            </span>
          </div>
        </section>

        {/* Right Side Panels: Details & Recording Tips */}
        <aside className={styles.sideStack}>
          {/* Card 1: Session Details */}
          <div className={styles.sideGlassCard}>
            <div className={styles.sideHeader}>
              <h2 className={styles.sideCardTitle}>Session details</h2>
              <button className={styles.changeLink} onClick={() => alert('Settings opened')}>
                Change
              </button>
            </div>

            <div className={styles.detailsList}>
              <div className={styles.detailRow}>
                <div className={styles.detailLeft}>
                  <Calendar size={16} className={styles.detailIcon} />
                  <span className={styles.detailLabel}>Date</span>
                </div>
                <span className={styles.detailValue}>
                  {new Date().toLocaleString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className={styles.detailRow}>
                <div className={styles.detailLeft}>
                  <Clock size={16} className={styles.detailIcon} />
                  <span className={styles.detailLabel}>Max duration</span>
                </div>
                <span className={styles.detailValue}>30:00 min</span>
              </div>

              <div className={styles.detailRow}>
                <div className={styles.detailLeft}>
                  <Volume2 size={16} className={styles.detailIcon} />
                  <span className={styles.detailLabel}>Audio quality</span>
                </div>
                <select
                  className={styles.qualitySelect}
                  value={audioQuality}
                  onChange={e => setAudioQuality(e.target.value)}
                >
                  <option value="High">High</option>
                  <option value="Lossless">Lossless</option>
                  <option value="Standard">Standard</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Recording Tips */}
          <div className={styles.sideGlassCard}>
            <div className={styles.sideHeader}>
              <h2 className={styles.sideCardTitle}>Recording tips</h2>
            </div>

            <div className={styles.tipsList}>
              <div className={styles.tipItem}>
                <div className={styles.tipBulletIcon}>
                  <Mic size={15} />
                </div>
                <div>
                  <div className={styles.tipItemTitle}>Find a quiet place</div>
                  <div className={styles.tipItemDesc}>Minimize background noise for better accuracy.</div>
                </div>
              </div>

              <div className={styles.tipItem}>
                <div className={styles.tipBulletIcon}>
                  <UserCheck size={15} />
                </div>
                <div>
                  <div className={styles.tipItemTitle}>Speak naturally</div>
                  <div className={styles.tipItemDesc}>Don&apos;t overthink. Be yourself.</div>
                </div>
              </div>

              <div className={styles.tipItem}>
                <div className={styles.tipBulletIcon}>
                  <Clock size={15} />
                </div>
                <div>
                  <div className={styles.tipItemTitle}>2–5 minutes is ideal</div>
                  <div className={styles.tipItemDesc}>Long enough to analyze, short enough to stay focused.</div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ── Bottom Section: 1. Choose Context & 2. Select Personas ── */}
      <div className={styles.bottomConfigRow}>
        
        {/* Step 1: Context Picker */}
        <section className={styles.configCard}>
          <div className={styles.configHeader}>
            <span className={styles.stepNum}>1.</span>
            <h2 className={styles.configTitle}>Choose a context</h2>
            <button className={styles.whyLink} onClick={() => alert('Context calibrates AI expectations. For example, pitch decks prioritize conviction and pacing, whereas lectures prioritize concept structure.')}>
              Why?
            </button>
          </div>

          <div className={styles.contextGrid}>
            {CONTEXTS.map((ctx) => {
              const Icon = ctx.icon;
              const isSelected = selectedContext === ctx.id;
              return (
                <button
                  key={ctx.id}
                  className={`${styles.contextTile} ${isSelected ? styles.contextTileActive : ''}`}
                  onClick={() => setSelectedContext(ctx.id)}
                >
                  <div className={styles.contextIconWrap}>
                    <Icon size={20} />
                  </div>
                  <span className={styles.contextTileLabel}>{ctx.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Personas Selector */}
        <section className={styles.configCard}>
          <div className={styles.configHeader}>
            <span className={styles.stepNum}>2.</span>
            <h2 className={styles.configTitle}>Select personas (3 max)</h2>
            <button className={styles.whyLink} onClick={() => alert('Mirror AI evaluates your speech through multiple specialized perspectives simultaneously.')}>
              Why?
            </button>
          </div>

          <div className={styles.personasRow}>
            {PERSONAS.map((p) => {
              const isSelected = selectedPersonas.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`${styles.personaChip} ${isSelected ? styles.personaChipActive : ''}`}
                  onClick={() => handleTogglePersona(p.id)}
                >
                  <div className={styles.avatarImgWrap}>
                    <img src={p.avatar} alt={p.name} className={styles.personaAvatarImg} />
                    {isSelected && (
                      <div className={styles.checkBadge}>
                        <Check size={10} strokeWidth={3} />
                      </div>
                    )}
                  </div>
                  <span className={styles.personaName}>{p.name}</span>
                </div>
              );
            })}

            {/* Add more button */}
            <div className={styles.addMoreChip} onClick={() => alert('Upgrade to Pro to unlock custom persona builders and unlimited feedback perspectives.')}>
              <div className={styles.addMoreCircle}>
                <Plus size={18} />
              </div>
              <span className={styles.personaName}>Add more</span>
            </div>
          </div>
        </section>
      </div>

      {/* ── Finish & Analyze Hero Action Bar ───────────────────── */}
      <button
        className={styles.finishAnalyzeBar}
        onClick={handleFinishAndAnalyze}
        disabled={isSubmitting}
      >
        <div className={styles.finishBarLeft}>
          <div className={styles.finishSparkleIcon}>
            <Sparkles size={20} />
          </div>
          <div className={styles.finishCopy}>
            <div className={styles.finishTitle}>
              {isSubmitting ? 'Analyzing & Generating Insights…' : 'Finish & Analyze'}
            </div>
            <div className={styles.finishSubtitle}>
              {isSubmitting
                ? 'Computing vocal intelligence metrics and multi-persona feedback…'
                : "We'll analyze your session and generate insights"}
            </div>
          </div>
        </div>

        <ChevronRight size={22} className={styles.finishChevron} />
      </button>
    </div>
  );
}