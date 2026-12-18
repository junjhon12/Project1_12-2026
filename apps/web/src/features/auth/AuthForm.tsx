"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoginInputSchema, RegisterInputSchema } from "@project1/shared";
import { loginUser, registerUser } from "@/lib/api";
import { useAuth } from "./AuthContext";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { setUser } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isRegister) {
        const parsed = RegisterInputSchema.safeParse({
          username,
          email,
          password,
        });
        if (!parsed.success) {
          setError(
            parsed.error.issues[0]?.message ?? "Please check your input"
          );
          return;
        }
        const res = await registerUser(parsed.data);
        setUser(res.user);
      } else {
        const parsed = LoginInputSchema.safeParse({ email, password });
        if (!parsed.success) {
          setError(
            parsed.error.issues[0]?.message ?? "Please check your input"
          );
          return;
        }
        const res = await loginUser(parsed.data);
        setUser(res.user);
      }

      router.push("/library");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Authentication request failed"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-md rounded-xl border border-slate-800 bg-slate-900/70 p-6">
      <h1 className="text-2xl font-bold text-white">
        {isRegister ? "Create an account" : "Log in"}
      </h1>
      <p className="mt-1 text-sm text-slate-400">
        {isRegister
          ? "Track your web novel reading progress across platforms."
          : "Sign in to manage your personal reading library."}
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        {isRegister && (
          <div>
            <label
              htmlFor="username"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_reader"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isRegister ? "At least 8 characters" : "••••••••"}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {isSubmitting
            ? "Please wait..."
            : isRegister
              ? "Sign up"
              : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-400 hover:text-indigo-300">
              Log in
            </Link>
          </>
        ) : (
          <>
            Need an account?{" "}
            <Link
              href="/register"
              className="text-indigo-400 hover:text-indigo-300"
            >
              Sign up
            </Link>
          </>
        )}
      </p>
    </div>
  );
}