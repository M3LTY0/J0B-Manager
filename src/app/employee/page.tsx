'use client';

import { useRouter } from 'next/navigation';
import { useContext, useEffect } from 'react';

import { AuthContext } from '@/lib/AuthProvider';

export default function EmployeePage() {
  // Any logged-in user can see this page. Send everyone else to /login.
  const { session, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading && session === null) {
      router.replace('/login');
    }
  }, [loading, session, router]);

  // Don't flash the page while checking the session or redirecting
  if (loading || session === null) {
    return null;
  }

  // Placeholder until the employee screen is built
  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
        <h1 className="text-3xl font-bold text-slate-900">Employee</h1>
        <p className="text-slate-500">Your shifts will show up here.</p>
      </div>
    </main>
  );
}
