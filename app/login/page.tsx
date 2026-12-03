
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);


    const handleAuth = async () => {
        if (isLoading) return;

        setIsLoading(true);
        setMessage("");
        setIsError(false);

    try {
    const supabase = createClient();

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      setMessage(
        data.session
          ? "Account created successfully!"
          : "Please check your email for a confirmation link."
      );
    } else {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Signed in successfully!");

        router.push("/");
        router.refresh();
    }
  } catch (error) {
    setIsError(true);
    setMessage(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
};


  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf5] px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-3xl font-bold text-orange-500"
          >
            BudgetWise
          </Link>
          <p className="mt-2 text-sm text-slate-500">
            Your money, your plan.
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-3xl border border-orange-100 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-800">
            {isSignUp ? "Create an account" : "Welcome back!"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isSignUp
              ? "Sign up to start managing your budget."
              : "Sign in to your BudgetWise account."}
          </p>

            <form
            onSubmit={async (event) => {
                event.preventDefault();
                await handleAuth();
            }}
            className="mt-6 space-y-4"
            >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                autoComplete={
                  isSignUp ? "new-password" : "current-password"
                }
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
              />
            </div>

            {/* Submit Button */}

            <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-orange-400 px-6 py-3 font-semibold text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
            {isLoading
                ? "Please wait..."
                : isSignUp
                ? "Create Account"
                : "Sign In"}
            </button>

          </form>

            {message && (
            <p
                role="status"
                className={`mt-4 rounded-xl p-3 text-sm ${
                isError
                    ? "bg-red-50 text-red-700"
                    : "bg-green-50 text-green-700"
                }`}
            >
                {message}
            </p>
            )}

          {/* Switch between Login and Signup */}
          <p className="mt-6 text-center text-sm text-slate-500">
            {isSignUp
              ? "Already have an account?"
              : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setPassword("");
              }}
              className="font-semibold text-orange-500 hover:text-orange-600"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          BudgetWise — Plan smarter, spend better.
        </p>
      </div>
    </main>
  );
}
