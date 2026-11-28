'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Role = 'rider' | 'driver';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('rider');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          role,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Create profile row if user was created
    if (data.user) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('profiles') as any).upsert({
        id: data.user.id,
        full_name: fullName,
        phone,
        role,
      });
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <main className="min-h-screen flex flex-col px-6 pt-12 pb-10">
      <div className="mb-6">
        <Link href="/" className="text-brand-navy-400 text-sm hover:text-white">
          ← Back
        </Link>
      </div>

      <div className="flex-1 flex flex-col max-w-sm mx-auto w-full">
        <div className="mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-green-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-green-600/30">
            <span className="text-2xl">🚗</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Create account</h1>
          <p className="text-brand-navy-300 mt-1 text-sm">Join Fleetaro</p>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => setRole('rider')}
            className={`rounded-xl py-3 text-sm font-medium border transition-all ${
              role === 'rider'
                ? 'bg-brand-green-600/20 border-brand-green-500 text-brand-green-400'
                : 'bg-brand-navy-900 border-brand-navy-700 text-brand-navy-300'
            }`}
          >
            👤 Rider / Sender
          </button>
          <button
            type="button"
            onClick={() => setRole('driver')}
            className={`rounded-xl py-3 text-sm font-medium border transition-all ${
              role === 'driver'
                ? 'bg-brand-green-600/20 border-brand-green-500 text-brand-green-400'
                : 'bg-brand-navy-900 border-brand-navy-700 text-brand-navy-300'
            }`}
          >
            🚗 Driver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm text-brand-navy-300 mb-1.5">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input"
              placeholder="Chioma Okeke"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm text-brand-navy-300 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm text-brand-navy-300 mb-1.5">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input"
              placeholder="0803 123 4567"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-brand-navy-300 mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="At least 6 characters"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-brand-navy-400 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-green-400 font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
