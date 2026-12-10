import { useLanguage } from '../i18n/LanguageContext';
import { useState } from 'react';
import axios from 'axios';
import { GoogleLogin } from '../components/GoogleLogin';
import '../components/GoogleLogin.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login, register } from '../api/auth';
import { useAuth } from '../auth/AuthContext';
import { Brand } from '../components/Brand';
import { LanguageSelector } from '../components/LanguageSelector';
import { ThemeToggle } from '../components/ThemeToggle';
import { useVideoState } from '../state/VideoStateContext';
import { catalogPath } from '../utils/catalogPath';

export function AuthPage({ registerMode = false }: { registerMode?: boolean }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signIn, checking } = useAuth();
  const { query } = useVideoState();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [username, setUsername] = useState('');

  const authenticate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || checking) return;
    setSubmitting(true);
    setMessage('');
    try {
      if (registerMode) {await register(email, password, username.trim());}
      const response = await login(email, password);
      signIn(response.data);
      setPassword('');
      navigate(from || catalogPath(query), { replace: true });
    } catch (error) {
      setMessage(
        axios.isAxiosError(error)
          ? error.response?.data?.error ||
              (error.response?.status === 401 ? 'Invalid email or password' : 'Unable to authenticate')
          : 'Unable to authenticate'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Brand resetSearch={false} />
        <div className="auth-topbar-actions">
          <LanguageSelector />
          <ThemeToggle />
          <Link className="back-button" to={catalogPath(query)}>← {t('Back to videos')}</Link>
        </div>
      </header>
      <section className="auth-card" aria-label={registerMode ? 'Registration' : 'Login'}>
        <span className="eyebrow">{t("WELCOME TO PROTUBE")}</span>
        <h1>{registerMode ? t("Create your account") : t("Welcome back")}</h1>
        <p>
          {registerMode
            ? t("Join ProTube and start sharing your videos.")
            : from
              ? t("Log in to continue to your private page.")
              : t("Log in to your account to continue.")}
        </p>
        <form onSubmit={authenticate} className="auth-form">
          {registerMode && (
            <>
              <label htmlFor="auth-username">{t("Username")}</label>
              <input
                id="auth-username"
                type="text"
                autoComplete="nickname"
                placeholder={t("Choose your username")}
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]{3,30}"
                title="Use 3 to 30 letters, numbers or underscores"
                aria-describedby="username-help"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
              <p id="username-help" className="auth-field-help">{t("Use 3 to 30 letters, numbers or underscores.")}</p>
            </>
          )}
          <label htmlFor="auth-email">{t("Email address")}</label>
          <input
            id="auth-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="auth-password">{t("Password")}</label>
          <input
            id="auth-password"
            type="password"
            placeholder={registerMode ? t("At least 8 characters") : t("Your password")}
            minLength={registerMode ? 8 : undefined}
            aria-describedby={registerMode ? 'password-help' : undefined}
            autoComplete={registerMode ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {registerMode && <p id="password-help" className="auth-field-help">{t("Use at least 8 characters.")}</p>}
          {message && (
            <p role="alert" className="auth-error">
              {message}
            </p>
          )}
          <button type="submit" className="auth-submit" disabled={submitting || checking}>
            {registerMode ? t("Create account") : t("Log in")}
          </button>
        </form>
        <GoogleLogin failed={new URLSearchParams(location.search).get('oauth') === 'failed'} />
        <p className="auth-switch">
          {registerMode ? t("Already have an account?") : t("Don't have an account?")}{' '}
          <Link
            to={registerMode ? '/login' : '/register'}
            state={location.state}
            onClick={() => {
              setMessage('');
              setPassword('');
            }}
          >
            {registerMode ? t("Log in") : t("Sign up")}
          </Link>
        </p>
      </section>
    </main>
  );
}
