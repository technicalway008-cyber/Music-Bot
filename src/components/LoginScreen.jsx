import { ShieldAlert, LogOut, Disc3 } from 'lucide-react';
import { API_BASE } from '../api.js';

export function LoginScreen({ user, authError, onLogout }) {
  const isDenied = user && !user.allowed;

  return (
    <div className="login-screen">
      <div className="login-glow login-glow-yt" />
      <div className="login-glow login-glow-sp" />

      <div className="login-card">
        <div className="login-brand">
          <div className="brand-icon">
            <Disc3 size={28} />
          </div>
          <div>
            <h1>VibeDeck</h1>
            <p>Discord Music & Voice Control</p>
          </div>
        </div>

        {isDenied ? (
          <div className="login-denied">
            <ShieldAlert size={40} className="denied-icon" />
            <h2>Access Restricted</h2>
            <p className="muted">
              Signed in as <strong>{user.globalName || user.username}</strong>, but{' '}
              {user.reason || 'you do not have the required Discord role to access this dashboard.'}
            </p>
            <button className="btn-secondary full-width" onClick={onLogout}>
              <LogOut size={16} />
              Sign out & try another account
            </button>
          </div>
        ) : (
          <>
            <h2>Control your server&apos;s music</h2>
            <p className="muted">
              Sign in with Discord to join voice channels and queue music from YouTube or
              Spotify. Only members with an authorized role can enter.
            </p>

            {authError && (
              <div className="error-banner">
                Authentication failed ({authError}). Check your Discord OAuth2 config and try
                again.
              </div>
            )}

            <a href={`${API_BASE}/auth/login`} className="btn-discord full-width">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
              </svg>
              Sign in with Discord
            </a>

            <div className="login-badges">
              <span className="pill-yt">YouTube View</span>
              <span className="pill-sp">Spotify View</span>
              <span className="pill-role">Role-Gated</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
