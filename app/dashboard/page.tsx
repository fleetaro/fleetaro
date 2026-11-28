'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatNaira } from '@/lib/utils';

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: 'rider' | 'driver' | 'admin';
};

type Wallet = {
  balance: number;
  currency: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/login');
        return;
      }

      setEmail(user.email ?? null);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: profileData } = await (supabase.from('profiles') as any)
        .select('id, full_name, phone, role')
        .eq('id', user.id)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData as Profile);
      } else {
        setProfile({
          id: user.id,
          full_name: (user.user_metadata?.full_name as string) || null,
          phone: (user.user_metadata?.phone as string) || null,
          role: (user.user_metadata?.role as 'rider' | 'driver') || 'rider',
        });
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: walletData } = await (supabase.from('wallets') as any)
        .select('balance, currency')
        .eq('user_id', user.id)
        .maybeSingle();

      if (walletData) {
        setWallet(walletData as Wallet);
      } else {
        setWallet({ balance: 0, currency: 'NGN' });
      }

      setLoading(false);
    }

    load();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="text-brand-navy-300 text-sm">Loading…</div>
      </main>
    );
  }

  const isDriver = profile?.role === 'driver';
  const displayName = profile?.full_name || email?.split('@')[0] || 'User';

  return (
    <main className="min-h-screen flex flex-col pb-8 safe-bottom">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <p className="text-brand-navy-400 text-sm">Welcome back</p>
          <h1 className="text-xl font-bold tracking-tight">{displayName}</h1>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-brand-navy-400 hover:text-white px-3 py-2 rounded-lg border border-brand-navy-700"
        >
          Log out
        </button>
      </header>

      <div className="px-5 space-y-5 flex-1">
        {/* Wallet card */}
        <div className="card bg-gradient-to-br from-brand-green-700/40 to-brand-navy-900 border-brand-green-600/30">
          <p className="text-brand-navy-300 text-sm mb-1">Wallet balance</p>
          <p className="text-3xl font-bold tracking-tight">
            {formatNaira(wallet?.balance ?? 0)}
          </p>
          <p className="text-xs text-brand-navy-400 mt-2 capitalize">
            {profile?.role || 'rider'} account
          </p>
        </div>

        {/* Quick actions – 5 icons: 2 left, center circle, 2 right */}
        <section>
          <h2 className="text-sm font-medium text-brand-navy-400 mb-4 uppercase tracking-wide">
            Quick actions
          </h2>

          {!isDriver ? (
            <div className="flex items-center justify-between gap-2">
              {/* Left column – 2 icons */}
              <div className="flex flex-col gap-3 flex-1">
                <Link
                  href="/ride"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-xl leading-none">🚲🚗</span>
                  <span className="text-xs font-medium text-center leading-tight">Book a Ride</span>
                </Link>
                <Link
                  href="/wallet"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">💰</span>
                  <span className="text-xs font-medium text-center">Wallet</span>
                </Link>
              </div>

              {/* Center circle */}
              <div className="flex-shrink-0 px-1">
                <Link
                  href="/ride"
                  className="w-20 h-20 rounded-full bg-brand-green-600 flex flex-col items-center justify-center shadow-lg shadow-brand-green-600/40 active:scale-95 transition border-4 border-brand-green-500/50"
                >
                  <span className="text-2xl">🚗</span>
                  <span className="text-[10px] font-semibold text-white mt-0.5">Go</span>
                </Link>
              </div>

              {/* Right column – 2 icons */}
              <div className="flex flex-col gap-3 flex-1">
                <Link
                  href="/cargo"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">📦</span>
                  <span className="text-xs font-medium text-center leading-tight">Send & Receive</span>
                </Link>
                <Link
                  href="/history"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">📜</span>
                  <span className="text-xs font-medium text-center">History</span>
                </Link>
              </div>
            </div>
          ) : (
            /* Driver layout – same structure */
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-3 flex-1">
                <Link
                  href="/driver/jobs"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">📋</span>
                  <span className="text-xs font-medium text-center leading-tight">Available Jobs</span>
                </Link>
                <Link
                  href="/wallet"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">💰</span>
                  <span className="text-xs font-medium text-center">Wallet</span>
                </Link>
              </div>

              <div className="flex-shrink-0 px-1">
                <Link
                  href="/driver/active"
                  className="w-20 h-20 rounded-full bg-brand-green-600 flex flex-col items-center justify-center shadow-lg shadow-brand-green-600/40 active:scale-95 transition border-4 border-brand-green-500/50"
                >
                  <span className="text-2xl">🛣️</span>
                  <span className="text-[10px] font-semibold text-white mt-0.5">Active</span>
                </Link>
              </div>

              <div className="flex flex-col gap-3 flex-1">
                <Link
                  href="/driver/active"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">📦</span>
                  <span className="text-xs font-medium text-center leading-tight">Cargo Jobs</span>
                </Link>
                <Link
                  href="/history"
                  className="card flex flex-col items-center gap-1.5 py-4 px-2 active:scale-[0.98] transition"
                >
                  <span className="text-2xl">📜</span>
                  <span className="text-xs font-medium text-center">History</span>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Profile summary */}
        <section className="card space-y-3">
          <h2 className="text-sm font-medium text-brand-navy-400 uppercase tracking-wide">
            Profile
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-brand-navy-400">Email</span>
              <span className="truncate max-w-[60%] text-right">{email}</span>
            </div>
            {profile?.phone && (
              <div className="flex justify-between">
                <span className="text-brand-navy-400">Phone</span>
                <span>{profile.phone}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-brand-navy-400">Role</span>
              <span className="capitalize text-brand-green-400">{profile?.role}</span>
            </div>
          </div>
        </section>

        <p className="text-center text-xs text-brand-navy-500 pt-2">
          Fleetaro · Interswitch Hackathon
        </p>
      </div>
    </main>
  );
}
