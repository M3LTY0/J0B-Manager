"use client";

import { Session } from "@supabase/supabase-js";
import { createContext, ReactNode, useEffect, useState } from "react";
import { supabase } from '@/lib/supabase';

const ADMIN_EMAILS = "admin@employportal.com";

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  admin: boolean;
  manager: boolean;
}

export const AuthContext = createContext<AuthContextValue>({
  session: null,
  loading: true,
  admin: false,
  manager: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const admin = session?.user.email?.toLowerCase() === ADMIN_EMAILS

  // No roles yet: every logged-in user counts as a manager. Swap this for a real check later.
  const manager = session !== null;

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
    <AuthContext value={{ session, loading, admin, manager }}>{children}</AuthContext>
  );
}
