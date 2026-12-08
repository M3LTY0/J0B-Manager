"use client"
import { useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthContext } from "@/lib/AuthProvider";
import { supabase } from "@/lib/supabase";

export const NavBar = () => {
  const { session, admin, manager } = useContext(AuthContext);
  const profileName: string =
    session?.user.user_metadata?.name ?? session?.user.email?.split("@")[0] ?? "";

  const pathname = usePathname();

  const handleHomeClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0 });
    }
  };

  const handleLogOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-slate-900">
            Teamployee
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link href="/" onClick={handleHomeClick} className="hover:text-blue-700">
            Home
          </Link>
          

          {session ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold uppercase text-blue-700">
                  {profileName.charAt(0)}
                </span>
                <span className="text-slate-900">{profileName}</span>
                {manager && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    Manager
                  </span>
                )}
                {admin && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogOut}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Log Out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
            >
              Log In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};
