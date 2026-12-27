import React, { useEffect, useState } from 'react';

interface AdminLoginProps {
  onSuccess: (token: string, email: string) => void;
  onCancel: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onCancel }) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [allowedEmail, setAllowedEmail] = useState('maxmaadcabdi197@gmail.com');

  const [statusError, setStatusError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parseJsonSafely = async (res: Response): Promise<{ ok: boolean; data: any; isHtml: boolean }> => {
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text();
    if (!rawText) {
      return { ok: false, data: null, isHtml: false };
    }
    const looksLikeHtml = contentType.includes('text/html') || rawText.trim().startsWith('<');
    if (looksLikeHtml) {
      return { ok: false, data: null, isHtml: true };
    }
    try {
      return { ok: true, data: JSON.parse(rawText), isHtml: false };
    } catch {
      return { ok: false, data: null, isHtml: false };
    }
  };

  const describeUnexpectedResponse = (res: Response, isHtml: boolean): string => {
    if (res.redirected || res.url.includes('__cookie_check') || res.url.includes('accounts.google.com')) {
      return 'Your session expired on this device. Please reload the app or open it once in Chrome to refresh your connection.';
    }
    if (res.status === 404 || (res.ok && isHtml)) {
      return 'The admin server endpoint is not reachable on this URL. Please verify the deployed server is running and reload the app.';
    }
    if (res.status >= 500) {
      return `Server error (${res.status}). The backend may be restarting—please try again in a moment.`;
    }
    if (isHtml) {
      return `Unexpected server response (${res.status}). Please reload the app and try again.`;
    }
    return `Unable to reach the admin server (HTTP ${res.status}). Please try again.`;
  };

  const checkAdminStatus = async () => {
    setStatusLoading(true);
    setStatusError('');
    try {
      const res = await fetch('/api/admin/status', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const parsed = await parseJsonSafely(res);
      if (!res.ok || !parsed.ok || !parsed.data) {
        setConfigured(true);
        setStatusError(describeUnexpectedResponse(res, parsed.isHtml));
        return;
      }
      setConfigured(Boolean(parsed.data?.configured));
      if (parsed.data?.allowedEmail) {
        setAllowedEmail(String(parsed.data.allowedEmail));
      }
    } catch {
      setConfigured(true);
      setStatusError(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'You appear to be offline. Please check your internet connection and tap Retry.'
          : 'Could not connect to the admin server. Please check your internet connection or reload the app.'
      );
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your admin Gmail address.');
      return;
    }
    if (!configured && password.length < 8) {
      setError('Please choose a password with at least 8 characters.');
      return;
    }
    if (!configured && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      const parsed = await parseJsonSafely(res);
      if (!parsed.ok || !parsed.data) {
        setError(describeUnexpectedResponse(res, parsed.isHtml));
        return;
      }
      if (!res.ok || !parsed.data?.token) {
        setError(parsed.data?.error || 'Unable to sign in as admin.');
        return;
      }
      onSuccess(parsed.data.token, parsed.data.email || cleanEmail);
    } catch {
      setError(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'You appear to be offline. Connect to the internet and try again.'
          : 'Unable to reach the server. Please refresh the app or reopen it in your browser, then try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="max-w-md w-full bg-white rounded-[32px] border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#10223d] px-8 py-8 text-center text-white relative">
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-5 left-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Go back"
          >
            <i className="fas fa-arrow-left text-sm"></i>
          </button>

          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#B932B8] to-[#3084FB] flex items-center justify-center shadow-lg">
            <i className="fas fa-user-shield text-2xl"></i>
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            {configured ? 'Admin Portal Sign In' : 'First-Run Admin Setup'}
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-2 leading-relaxed">
            Restricted strictly to the authorized HOGAAN Academy admin Gmail account. No other email can access this dashboard.
          </p>
        </div>

        <div className="p-8">
          {statusLoading ? (
            <div className="py-12 text-center text-slate-400">
              <i className="fas fa-spinner animate-spin text-2xl text-[#B932B8] mb-3"></i>
              <p className="text-xs font-bold uppercase tracking-wider">Checking admin security status...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {statusError && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium leading-relaxed space-y-2.5">
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-exclamation-triangle mt-0.5 text-amber-600 shrink-0"></i>
                    <span className="font-semibold">{statusError}</span>
                  </div>
                  <div className="flex items-center space-x-2 pt-0.5">
                    <button
                      type="button"
                      onClick={checkAdminStatus}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Reload App
                    </button>
                  </div>
                </div>
              )}

              {!configured && !statusError && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium leading-relaxed">
                  <p className="font-black uppercase tracking-wider mb-1">
                    <i className="fas fa-lock mr-1.5"></i>One-Time Admin Setup
                  </p>
                  Enter <span className="font-bold">{allowedEmail}</span> and set your admin password below. Once saved, it is securely hashed on the server and this setup locks permanently.
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#10223d]">
                  Admin Gmail
                </label>
                <div className="relative">
                  <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={allowedEmail}
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#B932B8] outline-none text-sm font-semibold text-[#10223d] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#10223d]">
                  {configured ? 'Admin Password' : 'Create Admin Password'}
                </label>
                <div className="relative">
                  <i className="fas fa-key absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={configured ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={configured ? 'Enter admin password' : 'Minimum 8 characters'}
                    className="w-full pl-11 pr-11 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#B932B8] outline-none text-sm font-semibold text-[#10223d] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                  </button>
                </div>
              </div>

              {!configured && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-black uppercase tracking-wider text-[#10223d]">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Re-enter admin password"
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#B932B8] outline-none text-sm font-semibold text-[#10223d] transition-all"
                  />
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start space-x-2">
                  <i className="fas fa-shield-alt mt-0.5 shrink-0"></i>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#B932B8] to-[#3084FB] hover:opacity-95 text-white text-xs font-black uppercase tracking-widest shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <i className={`fas ${isSubmitting ? 'fa-spinner animate-spin' : configured ? 'fa-sign-in-alt' : 'fa-check-shield'}`}></i>
                <span>
                  {isSubmitting
                    ? 'Verifying...'
                    : configured
                      ? 'Sign In to Admin Panel'
                      : 'Activate Admin Account'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
