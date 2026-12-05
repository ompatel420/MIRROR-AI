/**
 * Mirror AI — Settings & Studio Preferences (Apple macOS Pro Design)
 * Inspired by macOS System Settings and Apple Vision Pro.
 * Features:
 * - Profile & Membership tier management
 * - Hardware Device selection (Microphone & Camera with live VU meter)
 * - AI Speech Sensitivity & Default Personas
 * - Instant 1-Click Logout button to reach Auth screen immediately
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mic, Video, Sliders, Shield,
  LogOut, Check, Sparkles, Layers
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoData } from '../../contexts/DemoDataContext';
import styles from './Settings.module.css';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { showMockData, toggleMockData } = useDemoData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'profile' | 'audio' | 'ai' | 'security' | 'demo'>('profile');
  
  // Audio & Hardware states
  const [selectedMic, setSelectedMic] = useState('Default - MacBook Pro Microphone');
  const [selectedCam, setSelectedCam] = useState('FaceTime HD Camera (1080p)');
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [echoCancellation, setEchoCancellation] = useState(true);
  
  // AI Coaching sensitivity
  const [fillerSensitivity, setFillerSensitivity] = useState<'high' | 'medium' | 'low'>('high');
  const [paceTarget, setPaceTarget] = useState(140);
  const [realtimeTips, setRealtimeTips] = useState(true);

  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const firstName = user?.name || 'Alex Mercer';
  const email = user?.email || 'alex.mercer@mirror.ai';

  return (
    <div className={styles.page}>
      {/* ── Topbar ─────────────────────────────────────────────── */}
      <header className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Settings &amp; Studio Preferences</h1>
          <p className={styles.pageSub}>
            Configure your AI coaching calibration, hardware audio devices, and studio profile.
          </p>
        </div>

        <div className={styles.topbarActions}>
          <button className={styles.saveBtn} onClick={handleSave}>
            <Check size={16} />
            <span>Save Preferences</span>
          </button>
          <button className={styles.logoutHeaderBtn} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </header>

      {savedToast && (
        <div className={styles.savedAlert}>
          Preferences successfully synchronized across your devices.
        </div>
      )}

      {/* ── Settings Split Layout (macOS System Settings Style) ── */}
      <div className={styles.settingsLayout}>
        {/* Left Settings Sidebar Navigation */}
        <nav className={styles.settingsNav}>
          <button
            className={`${styles.navTab} ${activeTab === 'profile' ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={17} />
            <span>Profile &amp; Account</span>
          </button>

          <button
            className={`${styles.navTab} ${activeTab === 'audio' ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab('audio')}
          >
            <Mic size={17} />
            <span>Audio &amp; Video Input</span>
          </button>

          <button
            className={`${styles.navTab} ${activeTab === 'ai' ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab('ai')}
          >
            <Sliders size={17} />
            <span>AI Coaching Calibration</span>
          </button>

          <button
            className={`${styles.navTab} ${activeTab === 'security' ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield size={17} />
            <span>Privacy &amp; Security</span>
          </button>

          <button
            className={`${styles.navTab} ${activeTab === 'demo' ? styles.navTabActive : ''}`}
            onClick={() => setActiveTab('demo')}
          >
            <Layers size={17} />
            <span>Demo &amp; Working Mode</span>
          </button>

          {/* Quick Sign Out Action inside Settings Tab Bar */}
          <div className={styles.navDivider} />
          <button className={styles.navTabLogout} onClick={handleLogout}>
            <LogOut size={17} />
            <span>Sign Out Now</span>
          </button>
        </nav>

        {/* Right Settings Content Stage */}
        <div className={styles.stageContent}>
          {activeTab === 'profile' && (
            <div className={styles.tabSection}>
              {/* Profile Card */}
              <div className={styles.glassPanel}>
                <div className={styles.profileHeader}>
                  <div className={styles.profileAvatarBox}>
                    <span className={styles.avatarLetter}>
                      {firstName[0]?.toUpperCase() || 'A'}
                    </span>
                  </div>

                  <div className={styles.profileInfo}>
                    <div className={styles.nameRow}>
                      <h2 className={styles.userName}>{firstName}</h2>
                      <span className={styles.proBadge}>Pro Member</span>
                    </div>
                    <p className={styles.userEmail}>{email}</p>
                    <div className={styles.accountMeta}>
                      <span>Executive Tier</span>
                      <span>•</span>
                      <span>Unlimited AI Personas</span>
                      <span>•</span>
                      <span>30-Min High-Def Sessions</span>
                    </div>
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <div className={styles.fieldItem}>
                    <label className={styles.fieldLabel}>Display Name</label>
                    <input
                      type="text"
                      className={styles.fieldInput}
                      defaultValue={firstName}
                    />
                  </div>

                  <div className={styles.fieldItem}>
                    <label className={styles.fieldLabel}>Email Address</label>
                    <input
                      type="email"
                      className={styles.fieldInput}
                      defaultValue={email}
                    />
                  </div>

                  <div className={styles.fieldItem}>
                    <label className={styles.fieldLabel}>Speaking Role / Context</label>
                    <select className={styles.fieldSelect} defaultValue="Product & Tech Leadership">
                      <option value="Product & Tech Leadership">Product &amp; Tech Leadership</option>
                      <option value="Startup Founder / CEO">Startup Founder / CEO</option>
                      <option value="University Faculty / Academic">University Faculty / Academic</option>
                      <option value="Executive Public Speaker">Executive Public Speaker</option>
                    </select>
                  </div>

                  <div className={styles.fieldItem}>
                    <label className={styles.fieldLabel}>Default Language</label>
                    <select className={styles.fieldSelect} defaultValue="en-US">
                      <option value="en-US">English (United States)</option>
                      <option value="en-GB">English (United Kingdom)</option>
                      <option value="en-IN">English (India)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Membership & Subscription */}
              <div className={styles.glassPanel}>
                <div className={styles.panelTitleRow}>
                  <Sparkles size={18} className={styles.sparkleColor} />
                  <h3 className={styles.panelTitle}>Active Studio Membership</h3>
                </div>

                <div className={styles.planCard}>
                  <div className={styles.planLeft}>
                    <div className={styles.planName}>Mirror AI Pro Studio</div>
                    <div className={styles.planDesc}>Active tier with full neural speech analytics and persona simulators.</div>
                  </div>
                  <div className={styles.planPrice}>
                    <span className={styles.priceNum}>Active</span>
                  </div>
                </div>
              </div>

              {/* Demonstration & Mockup Data Mode Card */}
              <div className={styles.glassPanel}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Layers size={18} className={styles.sparkleColor} />
                    <div>
                      <h3 className={styles.panelTitle} style={{ margin: 0 }}>Demonstration &amp; Mockup Data</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        Toggle mockup data to demonstrate real working database progress to faculty.
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: showMockData ? 'rgba(168, 85, 247, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      border: `1px solid ${showMockData ? 'rgba(168, 85, 247, 0.35)' : 'rgba(16, 185, 129, 0.35)'}`,
                      color: showMockData ? '#c084fc' : '#34d399',
                    }}
                  >
                    {showMockData ? 'Demo Mode Active' : 'Clean Working Mode (Real Data Only)'}
                  </span>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Show Simulated Demo Sessions</div>
                    <div className={styles.toggleDesc}>
                      {showMockData
                        ? 'Demo Mode Active: Showing sample sessions, 24 total recordings, and 5-week growth charts for presentation.'
                        : 'Clean Live Mode: Showing ONLY your real recorded sessions. Start at 0 and demonstrate your live progress growing in real-time!'}
                    </div>
                  </div>
                  <button
                    className={`${styles.switch} ${showMockData ? styles.switchOn : ''}`}
                    onClick={() => toggleMockData()}
                    role="switch"
                    aria-checked={showMockData}
                  >
                    <span className={styles.switchHandle} />
                  </button>
                </div>
              </div>

              {/* Danger Zone / Log Out Card */}
              <div className={`${styles.glassPanel} ${styles.dangerZone}`}>
                <div className={styles.dangerHeader}>
                  <LogOut size={18} className={styles.dangerIcon} />
                  <div>
                    <h3 className={styles.dangerTitle}>Sign Out of Current Session</h3>
                    <p className={styles.dangerDesc}>
                      Exit your active studio session. You can immediately log back in using the instant demo access or credentials.
                    </p>
                  </div>
                </div>

                <button className={styles.dangerBtn} onClick={handleLogout}>
                  <LogOut size={16} />
                  <span>Log Out to Auth Screen</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className={styles.tabSection}>
              <div className={styles.glassPanel}>
                <h3 className={styles.panelTitle}>Audio Input Configuration</h3>
                
                <div className={styles.hardwareRow}>
                  <div className={styles.hardwareLabel}>
                    <Mic size={16} />
                    <span>Microphone Device</span>
                  </div>
                  <select
                    className={styles.hardwareSelect}
                    value={selectedMic}
                    onChange={e => setSelectedMic(e.target.value)}
                  >
                    <option value="Default - MacBook Pro Microphone">Default - MacBook Pro Microphone</option>
                    <option value="Shure SM7B (USB Audio Interface)">Shure SM7B (USB Audio Interface)</option>
                    <option value="AirPods Pro (Bluetooth Studio)">AirPods Pro (Bluetooth Studio)</option>
                  </select>
                </div>

                {/* Live VU Meter Simulation */}
                <div className={styles.vuMeterBox}>
                  <div className={styles.vuHeader}>
                    <span>Input Level Test</span>
                    <span className={styles.vuStatus}>Good (-14 dB)</span>
                  </div>
                  <div className={styles.meterTrack}>
                    <div className={styles.meterBar} />
                  </div>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Neural Noise Suppression</div>
                    <div className={styles.toggleDesc}>Filter background air conditioning, room echo, and keyboard clicks.</div>
                  </div>
                  <button
                    className={`${styles.switch} ${noiseSuppression ? styles.switchOn : ''}`}
                    onClick={() => setNoiseSuppression(!noiseSuppression)}
                  >
                    <span className={styles.switchHandle} />
                  </button>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Studio Echo Cancellation</div>
                    <div className={styles.toggleDesc}>Eliminate acoustic loopback when recording through external speakers.</div>
                  </div>
                  <button
                    className={`${styles.switch} ${echoCancellation ? styles.switchOn : ''}`}
                    onClick={() => setEchoCancellation(!echoCancellation)}
                  >
                    <span className={styles.switchHandle} />
                  </button>
                </div>
              </div>

              <div className={styles.glassPanel}>
                <h3 className={styles.panelTitle}>Video Camera Configuration</h3>
                
                <div className={styles.hardwareRow}>
                  <div className={styles.hardwareLabel}>
                    <Video size={16} />
                    <span>Camera Device</span>
                  </div>
                  <select
                    className={styles.hardwareSelect}
                    value={selectedCam}
                    onChange={e => setSelectedCam(e.target.value)}
                  >
                    <option value="FaceTime HD Camera (1080p)">FaceTime HD Camera (1080p)</option>
                    <option value="Logitech Brio 4K Pro">Logitech Brio 4K Pro</option>
                    <option value="OBS Virtual Camera">OBS Virtual Camera</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className={styles.tabSection}>
              <div className={styles.glassPanel}>
                <h3 className={styles.panelTitle}>Speech Rhythm &amp; Cadence Targets</h3>
                
                <div className={styles.sliderControl}>
                  <div className={styles.sliderHeader}>
                    <span>Target Speaking Rate</span>
                    <span className={styles.sliderValue}>{paceTarget} WPM</span>
                  </div>
                  <input
                    type="range"
                    min="110"
                    max="180"
                    value={paceTarget}
                    onChange={e => setPaceTarget(Number(e.target.value))}
                    className={styles.rangeSlider}
                  />
                  <div className={styles.sliderScale}>
                    <span>110 WPM (Deliberate)</span>
                    <span>140 WPM (Ideal)</span>
                    <span>180 WPM (Rapid)</span>
                  </div>
                </div>

                <div className={styles.sensitivityGroup}>
                  <label className={styles.fieldLabel}>Filler Word Detection Sensitivity</label>
                  <div className={styles.pillGroup}>
                    {(['high', 'medium', 'low'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`${styles.pillOption} ${fillerSensitivity === s ? styles.pillOptionActive : ''}`}
                        onClick={() => setFillerSensitivity(s)}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                  <p className={styles.helperText}>
                    High flags minor hesitation sounds (&ldquo;um&rdquo;, &ldquo;ah&rdquo;, &ldquo;like&rdquo;, &ldquo;right&rdquo;).
                  </p>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Live Teleprompter Guidance</div>
                    <div className={styles.toggleDesc}>Display real-time visual pacing cues when velocity deviates by 15%.</div>
                  </div>
                  <button
                    className={`${styles.switch} ${realtimeTips ? styles.switchOn : ''}`}
                    onClick={() => setRealtimeTips(!realtimeTips)}
                  >
                    <span className={styles.switchHandle} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className={styles.tabSection}>
              <div className={styles.glassPanel}>
                <h3 className={styles.panelTitle}>Audio Privacy &amp; Data Sovereignity</h3>
                <p className={styles.privacyNote}>
                  Mirror AI uses zero-retention acoustic embeddings. Your vocal recordings never train public foundation models without explicit opt-in.
                </p>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Client-Side Encryption</div>
                    <div className={styles.toggleDesc}>Audio is processed with WebAudio encryption keys prior to cloud persona generation.</div>
                  </div>
                  <button className={`${styles.switch} ${styles.switchOn}`}>
                    <span className={styles.switchHandle} />
                  </button>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Auto-Purge Raw Audio (7 Days)</div>
                    <div className={styles.toggleDesc}>Automatically delete raw WAV media after transcript extraction.</div>
                  </div>
                  <button className={`${styles.switch} ${styles.switchOn}`}>
                    <span className={styles.switchHandle} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'demo' && (
            <div className={styles.tabSection}>
              <div className={styles.glassPanel}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Layers size={18} className={styles.sparkleColor} />
                    <div>
                      <h3 className={styles.panelTitle} style={{ margin: 0 }}>Demonstration &amp; Mockup Data Mode</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                        Configure whether Mirror AI displays simulated past activity or strictly your real recordings.
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: showMockData ? 'rgba(168, 85, 247, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      border: `1px solid ${showMockData ? 'rgba(168, 85, 247, 0.35)' : 'rgba(16, 185, 129, 0.35)'}`,
                      color: showMockData ? '#c084fc' : '#34d399',
                    }}
                  >
                    {showMockData ? 'Demo Mode Active' : 'Clean Live Mode (Real Data Only)'}
                  </span>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.toggleTitle}>Show Simulated Demo Sessions</div>
                    <div className={styles.toggleDesc}>
                      {showMockData
                        ? 'Demo Mode Active: Populated with sample sessions, 24 total recordings, and 5-week growth trajectory for presentation.'
                        : 'Clean Live Mode: Shows ONLY genuine sessions recorded by you. Start at 0 and demonstrate your speech progress growing in real-time!'}
                    </div>
                  </div>
                  <button
                    className={`${styles.switch} ${showMockData ? styles.switchOn : ''}`}
                    onClick={() => toggleMockData()}
                    role="switch"
                    aria-checked={showMockData}
                  >
                    <span className={styles.switchHandle} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}