import { useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, register } from '../api/auth';
import { useAuth } from '../auth/AuthContext';
import { Brand } from '../components/Brand';
import { useVideoState } from '../state/VideoStateContext';
import { catalogPath } from '../utils/catalogPath';

export function AuthPage({ registerMode = false }: { registerMode?: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signIn } = useAuth();
  const { query } = useVideoState();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const authenticate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage('');
    const bytes = new TextEncoder().encode(email + ':' + password);
    const header = 'Basic ' + btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
    try {
      if (registerMode) await register(email, password);
      const response = await getCurrentUser(header);
      signIn({ email: response.data.email, publicName: response.data.publicName, header });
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
        <Link className="back-button" to={catalogPath(query)}>
          ← Back to videos
        </Link>
      </header>
      <section className="auth-card" aria-label={registerMode ? 'Registration' : 'Login'}>
        <span className="eyebrow">WELCOME TO PROTUBE</span>
        <h1>{registerMode ? 'Create your account' : 'Welcome back'}</h1>
        <p>
          {registerMode
            ? 'Join ProTube and start sharing your videos.'
            : from
              ? 'Log in to continue to your private page.'
              : 'Log in to your account to continue.'}
        </p>
        <form onSubmit={authenticate} className="auth-form">
          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            placeholder={registerMode ? 'At least 8 characters' : 'Your password'}
            minLength={registerMode ? 8 : undefined}
            autoComplete={registerMode ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {message && (
            <p role="alert" className="auth-error">
              {message}
            </p>
          )}
          <button type="submit" className="auth-submit" disabled={submitting}>
            {registerMode ? 'Create account' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">
          {registerMode ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link
            to={registerMode ? '/login' : '/register'}
            state={location.state}
            onClick={() => {
              setMessage('');
              setPassword('');
            }}
          >
            {registerMode ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </section>
    </main>
  );
}
