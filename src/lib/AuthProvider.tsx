"use client";

import { Session } from "@supabase/supabase-js";
import { createContext, ReactNode, useEffect, useState } from "react";
import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  manager: boolean;
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  loading: true,
  manager: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // The result of looking up the user's email in the managers table
  const [managerCheck, setManagerCheck] = useState<{ email: string; manager: boolean } | null>(null);

  const email = session?.user.email?.toLowerCase();

  // Still waiting to hear back from the managers table for this user
  const checkingManager = email !== undefined && managerCheck?.email !== email;

  // A manager is anyone whose email is in the managers table. Everyone else logged in is an employee.
  const manager = !checkingManager && managerCheck?.manager === true;

  useEffect(() => {
    if (email === undefined) {
      return;
    }

    supabase
      .from("managers")
      .select("email")
      .eq("email", email)
      .maybeSingle()
      .then(({ data }) => setManagerCheck({ email: email, manager: data !== null }));
  }, [email]);

  useEffect(() => {
    // Pick up a session that already exists when the app starts.
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

   

    // Keep the session in sync on sign in, sign out and token refresh.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    

    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <AuthContext value={{ session, loading: loading || checkingManager, manager }}>
      {children}
    </AuthContext>
  );
}
