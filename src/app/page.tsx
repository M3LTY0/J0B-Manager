import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-8 bg-white">
      <h1 className="text-5xl font-bold text-slate-900">Teamployee</h1>

      <Link
        className="rounded-2xl bg-blue-600 px-16 py-4 font-semibold text-white hover:bg-blue-700"
        href="/login">
        Continue
      </Link>
    </main>
  );
}
