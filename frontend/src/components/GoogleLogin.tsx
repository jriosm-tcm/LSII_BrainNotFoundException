import { useEffect, useState } from 'react';
import { getGoogleLoginStatus } from '../api/auth';

export function GoogleLogin({ failed }: { failed: boolean }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getGoogleLoginStatus(controller.signal)
      .then(response => { if (!controller.signal.aborted) setEnabled(response.data.enabled === true); })
      .catch(() => { /* Keep the normal login available if status cannot be loaded. */ });
    return () => controller.abort();
  }, []);
  return (
    <>
      {failed && <p className="auth-error" role="status">Google sign-in could not be completed. Try again or use your existing login.</p>}
      {enabled && (
        <a className="google-login" href="/api/oauth2/authorization/google">
          Continue with Google
        </a>
      )}
    </>
  );
}
