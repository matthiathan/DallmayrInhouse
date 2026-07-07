'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

function getFriendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'The email or password is incorrect, or this user has not been created in Supabase Auth.';
  }
  if (lower.includes('email not confirmed')) {
    return 'This email address has not been confirmed yet.';
  }
  return 'Sign-in failed. Please check your details and try again.';
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Enter both email and password.');
      return;
    }

    setLoading(true);
    const { error } = await supabase().auth.signInWithPassword({ email: cleanEmail, password });
    setLoading(false);

    if (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Supabase sign-in error:', error);
      }
      setErrorMsg(getFriendlyAuthError(error.message));
      return;
    }

    router.replace('/');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4 text-white">
      <form onSubmit={handleLogin} className="w-full max-w-sm rounded bg-gray-800 p-8 shadow-xl">
        <h1 className="mb-2 text-2xl font-bold">Dallmayr ERP Sign In</h1>
        <p className="mb-6 text-sm text-gray-400">Use a Supabase Auth user with active ERP access.</p>

        {errorMsg && (
          <div className="mb-4 rounded border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        <input
          type="email"
          placeholder="Email"
          className="mb-4 w-full rounded border border-gray-700 bg-gray-950 p-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          type="password"
          placeholder="Password"
          className="mb-6 w-full rounded border border-gray-700 bg-gray-950 p-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <button
          type="submit"
          className="w-full rounded bg-yellow-600 p-2 font-bold hover:bg-yellow-700 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        {process.env.NODE_ENV === 'development' && (
          <p className="mt-6 rounded bg-black/30 p-2 text-[11px] text-gray-400">
            Supabase URL configured: {process.env.NEXT_PUBLIC_SUPABASE_URL ? 'yes' : 'no'}
          </p>
        )}
      </form>
    </div>
  );
}
