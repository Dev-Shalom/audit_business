import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { loginAdmin, setupAdminPassword } from '../../utils/api';

interface AdminLoginProps {
  setupRequired: boolean;
  storageMode: 'convex' | 'local' | 'unknown';
  initialError?: string | null;
  onAuthenticated: () => void;
  onNavigateHome: () => void;
}

export function AdminLogin({
  setupRequired,
  storageMode,
  initialError = null,
  onAuthenticated,
  onNavigateHome,
}: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (setupRequired) {
      if (password.trim().length < 8) {
        setError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await setupAdminPassword(password);
        onAuthenticated();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not set password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin(password);
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas text-ink">
      <header className="border-b border-border-hair bg-canvas">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={onNavigateHome}
            className="shrink-0 whitespace-nowrap font-display text-[1.0625rem] font-semibold tracking-[-0.025em] text-ink transition-opacity duration-150 hover:opacity-70"
          >
            Shalom Uwagboe
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="link-glide text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to audit</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-14 sm:px-6">
        <div className="animate-panel-in">
          <div className="flex items-center gap-2 text-ink-muted">
            <Lock className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span className="small-caps text-xs font-medium">Private admin</span>
          </div>

          <h1 className="mt-3 font-display text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.026em] text-ink">
            {setupRequired ? 'Set your admin password' : 'Sign in to leads and analytics'}
          </h1>

          <p className="mt-2.5 text-sm leading-[1.65] text-ink-secondary">
            {setupRequired
              ? 'No ADMIN_PASSWORD environment variable is set yet. Create a password for this local preview now. In production on Vercel and Convex, set ADMIN_PASSWORD in your environment variables.'
              : 'Enter your private admin password to view audits, leads, funnel figures, and export CSV reports.'}
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-7 space-y-5 border border-border-strong bg-surface p-6"
          >
            <div>
              <label
                htmlFor="admin-password"
                className="small-caps block text-xs font-medium text-ink-muted"
              >
                {setupRequired ? 'New admin password' : 'Password'}
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete={setupRequired ? 'new-password' : 'current-password'}
                placeholder={setupRequired ? 'At least 8 characters' : 'Enter password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
              />
            </div>

            {setupRequired && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="small-caps block text-xs font-medium text-ink-muted"
                >
                  Confirm password
                </label>
                <input
                  id="admin-password-confirm"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-2 block min-h-[46px] w-full border border-border-strong bg-surface-subtle px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="border border-risk-border bg-risk-soft px-3.5 py-2.5 text-sm text-risk"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-surface transition-colors duration-200 hover:bg-accent-hover active:scale-[0.985] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Checking...'
                  : setupRequired
                  ? 'Save password and open dashboard'
                  : 'Sign in'}
              </span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-ink-muted">
            {storageMode === 'convex'
              ? 'Storage mode: Convex cloud database.'
              : storageMode === 'local'
              ? 'Storage mode: Local preview storage (connect CONVEX_URL for production).'
              : 'Storage mode: Could not confirm server connection yet.'}
          </p>
        </div>
      </main>
    </div>
  );
}
