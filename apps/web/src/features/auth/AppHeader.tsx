"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

export function AppHeader() {
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();

  async function handleLogout(): Promise<void> {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <nav className="flex items-center gap-6">
          <Link
            href="/"
            className="text-base font-bold tracking-tight text-white hover:text-indigo-300"
          >
            WebNovel Tracker
          </Link>
          <Link
            href="/"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            Discover
          </Link>
          <Link
            href="/library"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            My Library
          </Link>
          <Link
            href="/lists"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            Lists
          </Link>
          <Link
            href="/novels/new"
            className="text-sm text-slate-300 transition hover:text-white"
          >
            Submit
          </Link>
        </nav>

        <div className="flex items-center gap-3 text-sm">
          {isLoading ? (
            <span className="text-xs text-slate-500">Checking session...</span>
          ) : user ? (
            <>
              <Link
                href={`/users/${encodeURIComponent(user.username)}`}
                className="hidden text-slate-400 transition hover:text-white sm:inline"
              >
                Signed in as{" "}
                <strong className="text-slate-200">{user.username}</strong>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-slate-300 transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}