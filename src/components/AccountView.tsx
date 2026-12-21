import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { AuthSessionUser } from './Header';

interface AccountViewProps {
  currentUser: AuthSessionUser | null;
  onBack: () => void;
  onAuthenticated: (token: string, user: AuthSessionUser) => void;
  onLogout: () => void;
  onOpenAdminPanel: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  currentUser,
  onBack,
  onAuthenticated,
  onLogout,
  onOpenAdminPanel,
}) => {
  // Gmail Sign-Up / Sign-In state
  const [gmailName, setGmailName] = useState('');
  const [gmailEmail, setGmailEmail] = useState('');
  const [gmailError, setGmailError] = useState('');
  const [gmailLoading, setGmailLoading] = useState(false);

  // Admin / Moderator auth state
  const [adminStatus, setAdminStatus] = useState<{
    envConfigured: boolean;
    claimed: boolean;
    adminEmail: string | null;
  } | null>(null);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/admin-status')
      .then((res) => res.json())
      .then((data) => {
        setAdminStatus(data);
        if (data.adminEmail) {
          setAdminEmail(data.adminEmail);
        }
      })
      .catch(() => {
        setAdminStatus({ envConfigured: false, claimed: false, adminEmail: null });
      });
  }, []);

  const handleGmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGmailError('');
    setGmailLoading(true);
    try {
      const res = await fetch('/api/auth/gmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: gmailName, email: gmailEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGmailError(data.error || 'Could not sign in with Gmail.');
        return;
      }
      onAuthenticated(data.token, data.user);
    } catch {
      setGmailError('Network error while connecting to authentication service.');
    } finally {
      setGmailLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);

    const isClaimFlow = adminStatus && !adminStatus.envConfigured && !adminStatus.claimed;
    const endpoint = isClaimFlow ? '/api/auth/admin-setup' : '/api/auth/admin-login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail, password: adminPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || 'Authentication failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onOpenAdminPanel();
    } catch {
      setAdminError('Could not connect to server.');
    } finally {
      setAdminLoading(false);
    }
  };

  const isClaimFlow = adminStatus && !adminStatus.envConfigured && !adminStatus.claimed;

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Storefront</span>
      </button>

      {currentUser && (
        <div
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="bg-white dark:bg-[#181B20] border border-[#9AD5E3] dark:border-[#2A3340] p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center bg-[#F1F5F9] dark:bg-[#22262E]"
              style={{ color: 'var(--gc-accent)' }}
            >
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p
                className="text-xs uppercase tracking-wider font-semibold"
                style={{ color: 'var(--gc-accent)' }}
              >
                Signed in as {currentUser.role}
              </p>
              <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white">
                {currentUser.name} ({currentUser.email})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {(currentUser.role === 'admin' || currentUser.role === 'moderator') && (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                style={{
                  backgroundColor: 'var(--gc-accent)',
                  color: 'var(--gc-accent-fg)',
                  borderRadius: 'var(--gc-radius)',
                }}
                className="px-4 py-2 hover:opacity-90 text-xs font-semibold"
              >
                Open Admin Studio
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              style={{ borderRadius: 'var(--gc-radius)' }}
              className="px-4 py-2 border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold text-[#334155] dark:text-zinc-200 hover:bg-[#F8FAFC] dark:hover:bg-[#22262E]"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Card 1: Gmail Sign-Up & Customer Account */}
        <section
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div
                className="w-9 h-9 rounded-lg bg-[#F1F5F9] dark:bg-[#22262E] flex items-center justify-center"
                style={{ color: 'var(--gc-accent)' }}
              >
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-[#18181B] dark:text-white">
                  Continue with Gmail
                </h1>
                <p className="text-xs text-[#64748B] dark:text-zinc-400">
                  Instant shopper sign-up with your @gmail.com account
                </p>
              </div>
            </div>

            <form onSubmit={handleGmailSubmit} className="space-y-4 mt-6">
              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={gmailName}
                  onChange={(e) => setGmailName(e.target.value)}
                  placeholder="Alex Mercer"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-11 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-white text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Gmail Address
                </label>
                <input
                  type="email"
                  required
                  value={gmailEmail}
                  onChange={(e) => setGmailEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-11 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-white text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
                <p className="text-[11px] text-[#64748B] dark:text-zinc-400 mt-1">
                  Supports any @gmail.com address for order history and saved wishlists.
                </p>
              </div>

              {gmailError && (
                <p className="text-xs text-[#DC2626] dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                  {gmailError}
                </p>
              )}

              <button
                type="submit"
                disabled={gmailLoading}
                style={{
                  backgroundColor: 'var(--gc-accent)',
                  color: 'var(--gc-accent-fg)',
                  borderRadius: 'var(--gc-radius)',
                }}
                className="w-full h-11 hover:opacity-90 disabled:opacity-60 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity"
              >
                <UserCheck className="w-4 h-4" />
                <span>{gmailLoading ? 'Signing in...' : 'Sign Up / Sign In with Gmail'}</span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F1F5F9] dark:border-[#242830] text-xs text-[#64748B] dark:text-zinc-400">
            Your Gmail session syncs saved cart items, checkout preferences, and Tech Journal bookmarks.
          </div>
        </section>

        {/* Card 2: Moderator & Admin Portal */}
        <section
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#18181B] dark:text-white">
                  {isClaimFlow ? 'Claim Admin Studio Access' : 'Moderator / Admin Login'}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-zinc-400">
                  {isClaimFlow
                    ? 'First-run setup: register the store admin email and passcode'
                    : 'Edit theme, hero showcase, inventory, orders, and Tech Journal'}
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4 mt-6">
              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@gmail.com"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-11 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-white text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  {isClaimFlow ? 'Choose Admin Passcode (8+ chars)' : 'Admin Passcode'}
                </label>
                <input
                  type="password"
                  required
                  minLength={isClaimFlow ? 8 : 1}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-full h-11 px-3.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-[#18181B] dark:text-white text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              {adminError && (
                <p className="text-xs text-[#DC2626] dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                  {adminError}
                </p>
              )}

              <button
                type="submit"
                disabled={adminLoading}
                style={{ borderRadius: 'var(--gc-radius)' }}
                className="w-full h-11 bg-[#18181B] dark:bg-white hover:bg-[#27272A] dark:hover:bg-zinc-200 disabled:opacity-60 text-white dark:text-[#18181B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {adminLoading
                    ? 'Verifying...'
                    : isClaimFlow
                    ? 'Claim Admin Studio & Enter'
                    : 'Sign In to Admin Studio'}
                </span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-[#F1F5F9] dark:border-[#242830] text-xs text-[#64748B] dark:text-zinc-400">
            Passcodes are verified on the server with scrypt hashing and Bearer session tokens.
          </div>
        </section>
      </div>
    </div>
  );
};
