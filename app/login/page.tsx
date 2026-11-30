
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleEmailAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          router.push("/dashboard");
        } else {
          setMessage("Account created. Please check your email to confirm your account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/dashboard");
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to continue. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.hostname === "0.0.0.0" ? "http://localhost:3000" : window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) throw error;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Google login failed."
      );
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1428] via-[#101D3A] to-[#243B63] px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" />

      <section className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl shadow-black/30 lg:grid-cols-2">
        <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#101D3A] to-[#243B63] px-6 py-9 text-center text-white sm:px-10 sm:py-12 lg:min-h-[620px] lg:px-12">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 text-4xl font-black text-white shadow-xl shadow-orange-500/25 sm:h-24 sm:w-24 sm:text-5xl">
            S
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
            Welcome to
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            SAFRI
            <br />
            POSTER STUDIO
          </h1>

          <div className="my-6 h-1 w-24 rounded-full bg-gradient-to-r from-orange-400 via-white to-green-500" />

          <p className="max-w-sm text-sm leading-7 text-slate-200 sm:text-base">
            Create, customize and save your posters with Safri Poster Studio.
          </p>
        </div>

        <div className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#B96A12]">
                Account Access
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                {isSignup ? "Create Account" : "Welcome Back"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                {isSignup
                  ? "Create your account to get started."
                  : "Sign in to continue to your poster studio."}
              </p>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-xl bg-[#101D3A] px-4 py-3.5 font-bold text-white shadow-lg shadow-slate-900/20 transition hover:bg-[#243B63] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create Account"
                    : "Sign In"}
              </button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsSignup((current) => !current);
                  setMessage("");
                }}
                className="text-sm font-semibold text-[#B96A12] transition hover:text-[#8A4B08]"
              >
                {isSignup
                  ? "Already have an account? Sign in"
                  : "New here? Create an account"}
              </button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3.5 font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 disabled:opacity-60"
            >
              <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.03 13.22l7.98 6.19C12.9 13.72 17.99 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.97 46.98 31.84 46.98 24.55z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.99 28.59A14.4 14.4 0 0 1 10.22 24c0-1.59.27-3.13.76-4.59L3 13.22A23.9 23.9 0 0 0 0 24c0 3.87.93 7.523 10.78l7.99-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.01 0-11.1-4.22-12.99-9.91L3.03 13.78C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              Continue with Google
            </button>

            {message && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
              >
                {message}
              </div>
            )}

            <p className="mt-7 text-center text-xs leading-5 text-gray-400">
              Secure account access
              <span className="mx-2">•</span>
              Made for creators across India
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
