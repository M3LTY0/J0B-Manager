"use client";

import { useRouter } from "next/navigation";
import { useContext, useEffect, useMemo, useState } from "react";

import { AuthContext } from "@/lib/AuthProvider";
import type { SavedShift } from "@/schemas/shifts";

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(value: string) {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${period}`;
}

const cardClass = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";
const mutedClass = "text-sm text-slate-500";

export default function EmployeePage() {
  const { session, loading, manager } = useContext(AuthContext);
  const router = useRouter();
  const [shifts, setShifts] = useState<SavedShift[]>([]);
  const [loadingShifts, setLoadingShifts] = useState(true);
  const [error, setError] = useState("");

  const employeeName = String(
    session?.user.user_metadata?.full_name ?? "",
  ).trim();

  useEffect(() => {
    if (loading) return;
    if (session === null) {
      router.replace("/login");
    } else if (manager) {
      router.replace("/manager");
    }
  }, [loading, session, manager, router]);

  useEffect(() => {
    if (!session) return;

    let cancelled = false;

    async function loadShifts() {
      setLoadingShifts(true);
      setError("");

      try {
        const response = await fetch("/api/shifts", {
          headers: { Authorization: `Bearer ${session!.access_token}` },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Could not load your shifts.");
        }

        if (!cancelled) setShifts(data as SavedShift[]);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load your shifts.",
          );
        }
      } finally {
        if (!cancelled) setLoadingShifts(false);
      }
    }

    loadShifts();
    return () => {
      cancelled = true;
    };
  }, [session]);

  const myShifts = useMemo(() => {
    if (!employeeName) return [];
    return shifts
      .filter(
        (shift) =>
          shift.employeeName.trim().toLowerCase() ===
          employeeName.toLowerCase(),
      )
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
      );
  }, [shifts, employeeName]);

  if (loading || !session || manager) return null;

  return (
    <main className="flex-1 bg-slate-50">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            Employee Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Your shifts
          </h1>
          <p className="mt-2 text-slate-600">
            Welcome, {employeeName || session.user.email}.
          </p>
        </header>

        {loadingShifts && <p className={mutedClass}>Loading your shifts...</p>}

        {error && (
          <div
            className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loadingShifts && !error && !employeeName && (
          <div className={cardClass}>
            <h2 className="font-semibold text-slate-900">
              Your name is missing
            </h2>
            <p className={mutedClass}>
              Your account does not have a full name. Please contact your
              manager so your account details can be corrected.
            </p>
          </div>
        )}

        {!loadingShifts && !error && employeeName && myShifts.length === 0 && (
          <div className={cardClass}>
            <h2 className="font-semibold text-slate-900">
              No shifts assigned yet
            </h2>
            <p className={mutedClass}>
              Your upcoming shifts will appear here once your manager adds them.
            </p>
          </div>
        )}

        {myShifts.map((shift) => (
          <article key={shift.id} className={cardClass}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {formatDate(shift.date)}
                </h2>
                <p className="mt-1 text-blue-700 font-semibold">
                  {formatTime(shift.startTime)} – {formatTime(shift.endTime)}
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Assigned shift
              </span>
            </div>
            {shift.task && (
              <p className="mt-3 text-sm text-slate-700">Task: {shift.task}</p>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
