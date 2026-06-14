"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { register } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);

    try {
      await register({ username, password });
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to create account. Username might be taken.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden font-sans">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <Image src="/auth-bg.png" alt="Background" fill className="object-cover object-center" priority />
        <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm mix-blend-multiply"></div>
      </div>

      {/* Floating decorative elements */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-600/30 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-24 w-[30rem] h-[30rem] bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </div>

      {/* Auth Card */}
      <div className="relative z-10 w-full max-w-md mx-4 p-8 sm:p-10 bg-gray-900/40 backdrop-blur-2xl border border-gray-700/50 rounded-3xl shadow-[0_0_50px_rgba(88,28,135,0.3)] transition-all duration-500 hover:shadow-[0_0_60px_rgba(88,28,135,0.4)] hover:border-purple-500/30">
        <div className="flex flex-col items-center mb-10">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <Image src="/logo.png" alt="StoryVerse AI Logo" width={80} height={80} className="relative h-20 w-20 mb-6 rounded-2xl bg-gray-950 object-contain shadow-2xl ring-1 ring-white/10" priority />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-fuchsia-400 to-blue-400 mb-3 text-center drop-shadow-sm">Create Account</h1>
          <p className="text-base text-gray-300 font-medium">Join StoryVerse AI today</p>
        </div>

        {error && (
          <div className="mb-8 p-4 text-sm text-red-200 bg-red-950/50 border border-red-500/30 rounded-xl shadow-inner flex items-center gap-3 backdrop-blur-md">
             <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
            <span className="font-medium">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-8 p-4 text-sm text-emerald-200 bg-emerald-950/50 border border-emerald-500/30 rounded-xl shadow-inner flex items-center gap-3 backdrop-blur-md">
             <svg className="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
             </svg>
            <span className="font-medium">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-200 ml-1 tracking-wide" htmlFor="username">
              USERNAME
            </label>
            <div className="relative group">
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-gray-950/60 border border-gray-700/60 rounded-xl text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500/80 focus:border-purple-500/50 transition-all duration-300 placeholder:text-gray-500 shadow-inner group-hover:border-gray-600"
                placeholder="Choose a username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1 mb-1">
              <label className="block text-sm font-semibold text-gray-200 tracking-wide" htmlFor="password">
                PASSWORD
              </label>
            </div>
            <div className="relative group">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-gray-950/60 border border-gray-700/60 rounded-xl text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500/80 focus:border-purple-500/50 transition-all duration-300 placeholder:text-gray-500 shadow-inner group-hover:border-gray-600"
                placeholder="Create a password (min 6 chars)"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1 mb-1">
              <label className="block text-sm font-semibold text-gray-200 tracking-wide" htmlFor="confirmPassword">
                CONFIRM PASSWORD
              </label>
            </div>
            <div className="relative group">
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-gray-950/60 border border-gray-700/60 rounded-xl text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500/80 focus:border-purple-500/50 transition-all duration-300 placeholder:text-gray-500 shadow-inner group-hover:border-gray-600"
                placeholder="Confirm your password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !!success}
            className="group relative w-full py-4 px-4 bg-gradient-to-r from-blue-600 via-purple-600 to-fuchsia-600 hover:from-blue-500 hover:via-purple-500 hover:to-fuchsia-500 text-white font-bold text-lg rounded-xl shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(59,130,246,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : "Create User"}
            </span>
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800/60 text-center">
          <p className="text-gray-400 font-medium">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-bold transition-colors hover:underline underline-offset-4 decoration-blue-500/30">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
