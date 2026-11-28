import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <section className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-10 text-center">
        <div className="w-20 h-20 rounded-2xl bg-brand-green-600 flex items-center justify-center mb-6 shadow-lg shadow-brand-green-600/30">
          <span className="text-3xl">🚗</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">
          Fleet<span className="text-brand-green-400">aro</span>
        </h1>
        <p className="text-brand-navy-300 text-lg mb-8 max-w-xs">
          Move people. Move goods. Pay cashless.
        </p>
        <div className="w-full max-w-sm space-y-3">
          <Link href="/signup" className="btn-primary w-full block text-center">
            Get Started
          </Link>
          <Link href="/login" className="btn-secondary w-full block text-center">
            Log In
          </Link>
        </div>
      </section>
      <section className="px-6 pb-12 space-y-4 max-w-md mx-auto w-full">
        <div className="card flex gap-4 items-start">
          <span className="text-2xl">🚗</span>
          <div>
            <h3 className="font-semibold">Fleetaro Ride</h3>
            <p className="text-sm text-brand-navy-300 mt-0.5">Book a car, bike, keke or bus. Cashless & tracked.</p>
          </div>
        </div>
        <div className="card flex gap-4 items-start">
          <span className="text-2xl">📦</span>
          <div>
            <h3 className="font-semibold">Fleetaro Cargo</h3>
            <p className="text-sm text-brand-navy-300 mt-0.5">Send parcels & freight. Escrow payment until delivery.</p>
          </div>
        </div>
        <div className="card flex gap-4 items-start">
          <span className="text-2xl">💰</span>
          <div>
            <h3 className="font-semibold text-brand-green-400">Earn as Driver</h3>
            <p className="text-sm text-brand-navy-300 mt-0.5">One profile, one wallet. Earn from rides & cargo.</p>
          </div>
        </div>
      </section>
      <footer className="text-center text-brand-navy-500 text-sm pb-8 safe-bottom">
        Built for Interswitch Hackathon · Nigeria
      </footer>
    </main>
  );
}
