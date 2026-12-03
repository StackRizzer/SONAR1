import React, { useState, useEffect } from "react";
import { apiRequest } from "../api/client";
import RevealOnScroll from "../components/RevealOnScroll";
import SonarLogo from "../components/SonarLogo";

export default function AuthPage({ onAuthSuccess, defaultRegister = false }) {
  const [isRegister, setIsRegister] = useState(defaultRegister);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [universityEmail, setUniversityEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setIsRegister(defaultRegister);
  }, [defaultRegister]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister
        ? { username, email, password, university_email: universityEmail || null }
        : { email, password };
      const res = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      localStorage.setItem("sonar_token", res.access_token);
      onAuthSuccess(res.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <RevealOnScroll>
        <div className="sonar-card border rounded-2xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <SonarLogo className="w-9 h-9" />
            <div>
              <h2 className="font-display text-xl font-extrabold text-zinc-900 dark:text-white">
                {isRegister ? "Create Student Account" : "Sign In to SONAR"}
              </h2>
              <p className="font-mono text-[11px] text-zinc-500 dark:text-emerald-200/60">
                {isRegister ? "Enable wishlist & expiry alerts" : "Access your saved courses & alerts"}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-3.5">
            {isRegister && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="email"
                  placeholder="University .edu / .ac Email (Optional)"
                  value={universityEmail}
                  onChange={(e) => setUniversityEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                />
              </>
            )}

            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
            />

            <button
              type="submit"
              className="btn-slide-neon w-full min-h-[44px] py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-sm"
            >
              {isRegister ? "Register & Enable Alerts" : "Sign In"}
            </button>
          </form>

          <button
            onClick={() => setIsRegister((v) => !v)}
            className="mt-4 w-full text-center text-xs text-zinc-500 dark:text-emerald-200/70 hover:text-zinc-900 dark:hover:text-white transition"
          >
            {isRegister ? "Already have an account? Sign In" : "Need an account? Register"}
          </button>
        </div>
      </RevealOnScroll>
    </div>
  );
}