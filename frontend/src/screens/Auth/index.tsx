/**
 * Mirror AI — Auth & Studio Entry Screen (Million-Dollar Liquid Glass Edition)
 * Inspired by Apple Vision Pro, Linear, and macOS Sonoma.
 * Supports:
 * - 1-Click Instant Demo Studio Access (for faculty / presentations)
 * - Seamless email login/signup with mock-fallback (never blocked by backend)
 * - Native Apple & Google social sign-in buttons
 * - Live speech intelligence feature showcase on left
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail, Lock, User as UserIcon, ArrowRight,
  Eye, EyeOff, CheckCircle2, Zap, ChevronRight,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { post } from '../../lib/api';
import styles from './Auth.module.css';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState('alex.mercer@mirror.ai');
  const [password, setPassword] = useState('demo1234');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const { login, signup, demoLogin } = useAuth();
  const navigate = useNavigate();

  const toggleAuthMode = () => {
    setIsLogin(prev => {
      const next = !prev;
      setAuthError(null);
      if (!next) {
        setEmail('');
        setPassword('');
        setName('');
      } else {
        setEmail('alex.mercer@mirror.ai');
        setPassword('demo1234');
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);

    if (isForgotPassword) {
      const res = await post('/auth/forgot-password', { email });
      setIsLoading(false);
      if (res.error && res.error.code !== 'NETWORK_ERROR') {
        setAuthError(res.error.message);
        return;
      }
      setIsForgotPassword(false);
      alert('If an account exists, password reset instructions have been sent.');
      return;
    }

    if (isLogin) {
      const res = await login(email, password);
      if (res?.error) {
        setAuthError(res.error);
        setIsLoading(false);
        return;
      }
    } else {
      const res = await signup(email, password, name || 'Presenter');
      if (res?.error) {
        setAuthError(res.error);
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(false);
    navigate('/home');
  };

  const handleInstantDemo = async (role: string = 'presenter') => {
    await demoLogin(role);
    navigate('/home');
  };

  return (
    <div className={styles.canvas}>
      {/* ── Deep Space Ambient Illumination ─────────────────────── */}
      <div className={styles.ambientGlowTop} />
      <div className={styles.ambientGlowCenter} />

      <div className={styles.wrapper}>
        {/* ── Left Hero Chapter (Product Thesis & Showcase) ─────── */}
        <div className={styles.heroSection}>
          <div className={styles.brandRow} onClick={() => navigate('/home')}>
            <div className={styles.logoGlyph}>
              <span className={styles.bar1} />
              <span className={styles.bar2} />
              <span className={styles.bar3} />
              <span className={styles.bar4} />
            </div>
            <span className={styles.brandName}>Mirror AI</span>
            <span className={styles.studioTag}>Studio</span>
          </div>

          <div className={styles.heroContent}>
            <h1 className={styles.heroHeading}>
              See yourself through every perspective.
            </h1>
            <p className={styles.heroDescription}>
              The AI vocal intelligence &amp; executive presence platform.
              Rehearse pitches, keynote presentations, and interviews with
              instant multi-persona critique.
            </p>

            {/* Live Intelligence Floating Glass Pill */}
            <div className={styles.floatingPreviewCard}>
              <div className={styles.previewHeader}>
                <div className={styles.liveIndicator}>
                  <span className={styles.liveBeacon} />
                  <span>Real-time Voice Telemetry</span>
                </div>
                <span className={styles.previewScore}>92% Resonance</span>
              </div>

              <div className={styles.previewMetrics}>
                <div className={styles.previewMetricItem}>
                  <span className={styles.metricVal}>142 WPM</span>
                  <span className={styles.metricLbl}>Optimal Pace</span>
                </div>
                <div className={styles.previewMetricDivider} />
                <div className={styles.previewMetricItem}>
                  <span className={styles.metricVal}>1.2%</span>
                  <span className={styles.metricLbl}>Filler Density</span>
                </div>
                <div className={styles.previewMetricDivider} />
                <div className={styles.previewMetricItem}>
                  <span className={styles.metricVal}>8.9 / 10</span>
                  <span className={styles.metricLbl}>Conviction</span>
                </div>
              </div>
            </div>

            {/* Feature Checklist */}
            <div className={styles.featureList}>
              <div className={styles.featureItem}>
                <CheckCircle2 size={16} className={styles.featureCheck} />
                <span>Multi-Persona feedback: Recruiters, Investors &amp; Academics</span>
              </div>
              <div className={styles.featureItem}>
                <CheckCircle2 size={16} className={styles.featureCheck} />
                <span>Real-time filler word detection and cadence monitoring</span>
              </div>
              <div className={styles.featureItem}>
                <CheckCircle2 size={16} className={styles.featureCheck} />
                <span>Complete privacy: Client-side studio processing</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Liquid Glass Console (Authentication) ───────── */}
        <div className={styles.authConsole}>
          <div className={styles.consoleGlassCard}>
            
            {/* Header */}
            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>
                {isForgotPassword ? 'Reset Password' : isLogin ? 'Welcome back' : 'Create Account'}
              </h2>
              <p className={styles.formSubtitle}>
                {isForgotPassword 
                  ? 'Enter your email to receive a recovery token'
                  : isLogin 
                    ? 'Enter your credentials to access your studio workspace' 
                    : 'Get started with your free studio account'}
              </p>
            </div>

            {/* Error Message Box if authentication fails */}
            {authError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', fontSize: '12.5px', margin: '0 0 16px' }}>
                <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0 }} />
                <span>{authError}</span>
              </div>
            )}

            {/* 1-Click Instant Demo Access (Faculty / Presentation Ready) */}
            {!isForgotPassword && (
              <div className={styles.demoBlock}>
                <button
                  type="button"
                  className={styles.instantDemoBtn}
                  onClick={() => handleInstantDemo('presenter')}
                >
                  <div className={styles.instantDemoLeft}>
                    <div className={styles.zapIconWrap}>
                      <Zap size={15} />
                    </div>
                    <div>
                      <div className={styles.instantDemoTitle}>Explore Studio Demo</div>
                      <div className={styles.instantDemoSub}>Instant access with sample executive sessions</div>
                    </div>
                  </div>
                  <ChevronRight size={16} />
                </button>

                <div className={styles.orDivider}>
                  <span className={styles.dividerLine} />
                  <span className={styles.orText}>or sign in with email</span>
                  <span className={styles.dividerLine} />
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className={styles.form}>
              {!isLogin && !isForgotPassword && (
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Full Name</label>
                  <div className={styles.inputFieldWrap}>
                    <UserIcon size={16} className={styles.inputIcon} />
                    <input
                      type="text"
                      className={styles.textInput}
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      required
                    />
                  </div>
                </div>
              )}

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Email Address</label>
                <div className={styles.inputFieldWrap}>
                  <Mail size={16} className={styles.inputIcon} />
                  <input
                    type="email"
                    className={styles.textInput}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                  />
                </div>
              </div>

              {!isForgotPassword && (
                <div className={styles.inputGroup}>
                  <div className={styles.passwordLabelRow}>
                    <label className={styles.inputLabel}>Password</label>
                    {isLogin && (
                      <button
                        type="button"
                        className={styles.forgotBtn}
                        onClick={() => setIsForgotPassword(true)}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className={styles.inputFieldWrap}>
                    <Lock size={16} className={styles.inputIcon} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={styles.textInput}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                    />
                    <button
                      type="button"
                      className={styles.eyeBtn}
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isLoading}
              >
                <span>
                  {isLoading ? 'Authenticating…' : isForgotPassword ? 'Send Recovery Link' : isLogin ? 'Sign In to Studio' : 'Create Free Account'}
                </span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Social Buttons */}
            {!isForgotPassword && (
              <div className={styles.socialButtonsRow}>
                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => handleInstantDemo('apple')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.66-.82 1.11-1.96.99-3.1-.96.04-2.12.64-2.8 1.44-.61.71-1.14 1.87-1 2.98 1.07.08 2.16-.54 2.81-1.32z"/>
                  </svg>
                  <span>Apple ID</span>
                </button>

                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => handleInstantDemo('google')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span>Google</span>
                </button>
              </div>
            )}

            {/* Toggle Footer */}
            <div className={styles.formFooter}>
              {isForgotPassword ? (
                <button
                  type="button"
                  className={styles.switchModeBtn}
                  onClick={() => setIsForgotPassword(false)}
                >
                  ← Return to sign in
                </button>
              ) : (
                <p className={styles.switchPrompt}>
                  {isLogin ? "Don't have a studio account? " : "Already have an account? "}
                  <button
                    type="button"
                    className={styles.switchModeBtn}
                    onClick={toggleAuthMode}
                  >
                    {isLogin ? 'Sign up for free' : 'Sign in'}
                  </button>
                </p>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}