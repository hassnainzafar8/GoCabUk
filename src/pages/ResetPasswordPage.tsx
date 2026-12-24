import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';
import { confirmPasswordReset } from '../services/bookingService';

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const MIN_PASSWORD_LENGTH = 10;
const MAX_PASSWORD_CHARS = 128;
const MAX_BCRYPT_BYTES = 72;

function extractResetToken(): string {
  if (typeof window === 'undefined') return '';

  // Primary: URL fragment (#token=...) — never sent to servers in HTTP requests or Referer headers
  const hash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  if (hash) {
    const hashParams = new URLSearchParams(hash);
    const hashToken = (hashParams.get('token') ?? '').trim();
    if (hashToken) return hashToken;
  }

  // Fallback: query string (?token=...) for compatibility
  if (window.location.search) {
    const searchParams = new URLSearchParams(window.location.search);
    const queryToken = (searchParams.get('token') ?? '').trim();
    if (queryToken) return queryToken;
  }

  return '';
}

function getUtf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [tokenChecked, setTokenChecked] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resetComplete, setResetComplete] = useState(false);

  useEffect(() => {
    const extracted = extractResetToken();
    setToken(extracted);
    setTokenChecked(true);

    // Immediately scrub any token from the address bar and browser history
    if (
      typeof window !== 'undefined' &&
      (window.location.hash !== '' || window.location.search !== '')
    ) {
      window.history.replaceState({}, '', '/admin/reset-password');
    }
  }, []);

  const hasValidTokenFormat = TOKEN_PATTERN.test(token);

  const inputClass =
    'mt-1 block h-10 w-full rounded-md border border-[#DCE3EA] bg-white px-3 pr-10 text-sm text-[#202B38] placeholder:text-[#78889A] focus:border-[#0F7E69] focus:outline-none focus:ring-2 focus:ring-[#16A58A]/25';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!hasValidTokenFormat) {
      setError('This password reset link is invalid or incomplete. Please request a new link.');
      return;
    }

    const charLen = [...newPassword].length;
    if (charLen < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (charLen > MAX_PASSWORD_CHARS) {
      setError(`Password must be ${MAX_PASSWORD_CHARS} characters or fewer.`);
      return;
    }
    if (getUtf8ByteLength(newPassword) > MAX_BCRYPT_BYTES) {
      setError(
        `Password must be ${MAX_BCRYPT_BYTES} bytes or fewer (some symbols/emoji count as multiple bytes).`
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmPasswordReset(token, newPassword, confirmPassword);
      setNewPassword('');
      setConfirmPassword('');
      setToken('');
      setResetComplete(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reset your password. The link may have expired or already been used.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Reset Password | GO CAB UK Staff Portal"
        description="Reset your GO CAB UK staff administrator password."
        canonicalPath="/admin/reset-password"
        noindex
      />
      <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-lg border border-[#DCE3EA] bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#10243A] text-white shrink-0">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#10243A]">Reset Admin Password</h1>
              <p className="text-xs text-[#506072]">
                GO CAB UK Staff Portal · Single-use secure reset
              </p>
            </div>
          </div>

          {!tokenChecked ? (
            <p className="mt-6 text-sm text-[#506072]" aria-busy="true">
              Validating reset link…
            </p>
          ) : resetComplete ? (
            <div className="mt-6 space-y-5">
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-md border border-[#B6E0D6] bg-[#E6F4F1] px-3.5 py-3 text-sm text-[#0F5E4F]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Password updated successfully</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#0F5E4F]/90">
                    All previously signed-in sessions have been revoked. You can now sign in with
                    your new password.
                  </p>
                </div>
              </div>
              <Link
                to="/admin"
                className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#10243A] px-5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors"
              >
                Return to Staff Sign In
              </Link>
            </div>
          ) : !hasValidTokenFormat ? (
            <div className="mt-6 space-y-5">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-3 text-sm text-[#B42318]"
              >
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Invalid or missing reset link</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Please open the complete link from your password reset email, or request a new
                    link from the staff sign-in page. Links expire after 30 minutes and can only be
                    used once.
                  </p>
                </div>
              </div>
              <Link
                to="/admin"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#10243A] px-5 text-sm font-semibold text-white hover:bg-[#1A3654] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Staff Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-[#10243A]">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    maxLength={MAX_PASSWORD_CHARS}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                    placeholder="At least 10 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#506072] hover:text-[#10243A] mt-0.5"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#506072]">
                  Use at least {MIN_PASSWORD_LENGTH} characters (maximum {MAX_BCRYPT_BYTES} bytes).
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold text-[#10243A]"
                >
                  Confirm new password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    maxLength={MAX_PASSWORD_CHARS}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Re-enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#506072] hover:text-[#10243A] mt-0.5"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#F2C6C2] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-md bg-[#0F7E69] px-5 text-sm font-semibold text-white hover:bg-[#0D6B59] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Updating password…' : 'Set New Password'}
              </button>

              <div className="pt-1 text-center">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#506072] hover:text-[#10243A]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to Staff Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
