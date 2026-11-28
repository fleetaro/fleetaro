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
        // Fallback from auth metadata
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

        {/* Quick actions */}
        <section>
          <h2 className="text-sm font-medium text-brand-navy-400 mb-3 uppercase tracking-wide">
            Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {!isDriver && (
              <>
                <Link href="/ride" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
                  <span className="text-2xl">🚗</span>
                  <span className="text-sm font-medium">Book a Ride</span>
                </Link>
                <Link href="/cargo" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
                  <span className="text-2xl">📦</span>
                  <span className="text-sm font-medium">Send Cargo</span>
                </Link>
              </>
            )}
            {isDriver && (
              <>
                <Link href="/driver/jobs" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
                  <span className="text-2xl">📋</span>
                  <span className="text-sm font-medium">Available Jobs</span>
                </Link>
                <Link href="/driver/active" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
                  <span className="text-2xl">🛣️</span>
                  <span className="text-sm font-medium">Active Trip</span>
                </Link>
              </>
            )}
            <Link href="/wallet" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
              <span className="text-2xl">💰</span>
              <span className="text-sm font-medium">Wallet</span>
            </Link>
            <Link href="/history" className="card flex flex-col items-center gap-2 py-5 active:scale-[0.98] transition">
              <span className="text-2xl">📜</span>
              <span className="text-sm font-medium">History</span>
            </Link>
          </div>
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
