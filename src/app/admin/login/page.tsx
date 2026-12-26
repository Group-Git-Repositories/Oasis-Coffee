"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, Lock, User, AlertCircle, Eye, EyeOff } from "lucide-react";
import {
  CoffeeBranchIllustration,
  CoffeeBeanSketch,
} from "@/components/HandDrawnAccents";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden bg-gradient-to-br from-[#1d3325] via-[#233f2d] to-[#182b1f] oasis-texture">
      {/* Ambient botanical & coffee glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-400/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-24 w-[26rem] h-[26rem] rounded-full bg-amber-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(110,231,183,0.12)_0%,transparent_65%)]"
      />

      {/* Hand-drawn CoffeeBranchIllustration & bean accents */}
      <CoffeeBranchIllustration className="pointer-events-none absolute -right-10 -top-6 w-64 h-64 sm:w-80 sm:h-80 lg:w-[26rem] lg:h-[26rem] text-emerald-300/35 rotate-12" />
      <CoffeeBranchIllustration className="pointer-events-none absolute -left-10 -bottom-8 w-60 h-60 sm:w-76 sm:h-76 lg:w-96 lg:h-96 text-emerald-300/30 -scale-x-100 -scale-y-100 rotate-12" />
      <CoffeeBeanSketch className="pointer-events-none absolute top-14 left-8 sm:left-16 w-12 h-12 sm:w-16 sm:h-16 text-amber-200/25 -rotate-12" />
      <CoffeeBeanSketch className="pointer-events-none absolute bottom-14 right-8 sm:right-20 w-10 h-10 sm:w-14 sm:h-14 text-amber-200/25 rotate-45" />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#213327]/85 backdrop-blur-xl border border-emerald-300/30 shadow-[0_24px_80px_rgba(0,0,0,0.45)] p-7 sm:p-9">
        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/70 to-transparent"
        />
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 flex items-center justify-center mb-4 shadow-inner">
            <Coffee className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Oasis Coffee Admin
          </h1>
          <p className="text-sm text-emerald-100/75 mt-1">
            Sign in to manage menu, gallery, and site content
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-semibold uppercase tracking-wider text-emerald-100/80 mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-emerald-200/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16241b]/80 border border-emerald-400/25 text-white placeholder:text-emerald-100/40 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-emerald-100/80 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-emerald-200/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#16241b]/80 border border-emerald-400/25 text-white placeholder:text-emerald-100/40 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-emerald-200/70 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer mt-2 shadow-lg shadow-emerald-950/30"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-emerald-400/20 text-center">
          <a
            href="/"
            className="text-xs text-emerald-100/70 hover:text-emerald-200 transition-colors"
          >
            &larr; Return to Oasis Coffee website
          </a>
        </div>
      </div>
    </div>
  );
}
