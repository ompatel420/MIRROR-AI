/**
 * Mirror AI — Splash Screen
 * Implements: App Flow §1 (auth-gate on launch)
 * Shown while AuthContext checks the stored token.
 * Full visual polish deferred to Phase 14.
 */

import styles from './Splash.module.css';

export default function SplashScreen() {
  return (
    <div className={styles.splash}>
      <h1 className={styles.logo}>Mirror AI</h1>
      <p className={styles.tagline}>See Yourself Through Every Perspective</p>
    </div>
  );
}
