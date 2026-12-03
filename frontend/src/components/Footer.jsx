import React, { useEffect, useRef } from "react";
import { Cpu, ArrowUpRight } from "lucide-react";
import SonarLogo from "./SonarLogo";

export default function Footer({ user, setActivePage }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const scrollToTopAndGo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-zinc-200 dark:border-emerald-900/60 bg-[#03120b]">
      {/* Playing Background Video */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none"
      >
        <source src="/footer-bg.mp4" type="video/mp4" />
        <source src="https://assets.mixkit.co/videos/30094/30094-1080.mp4" type="video/mp4" />
        <source
          src="https://assets.mixkit.co/videos/preview/mixkit-animation-of-a-futuristic-circuit-board-42956-large.mp4"
          type="video/mp4"
        />
      </video>

      {/* Deep Emerald & Obsidian Atmospheric Tint over Video */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#020805]/90 via-[#041a10]/60 to-[#020805]/85 pointer-events-none" />
      <div className="absolute inset-0 dot-matrix-green opacity-35 pointer-events-none" />

      {/* Glassmorphic Footer Container Floating Above the Video */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl p-6 sm:p-9 backdrop-blur-2xl bg-white/75 dark:bg-[#04180e]/45 border border-white/60 dark:border-emerald-400/20 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-zinc-300/60 dark:border-emerald-500/20">
            {/* Brand Card */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <SonarLogo className="w-8 h-8" />
                <span className="font-logo font-extrabold text-base sm:text-lg tracking-[0.18em] text-zinc-900 dark:text-white">
                  SONAR
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-md backdrop-blur-md bg-white/60 dark:bg-emerald-950/60 border border-zinc-300 dark:border-emerald-700/50 text-zinc-700 dark:text-emerald-300">
                  by PROJECT:ULTA
                </span>
              </div>
              <p className="text-xs text-zinc-700 dark:text-zinc-200/85 leading-relaxed max-w-sm">
                Automated machine learning radar tracking verified free courses, developer tools,
                and student amenities with live value calculation and expiration alerts.
              </p>
            </div>

            {/* Platform Links */}
            <div className="md:col-span-3 space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-emerald-400">
                Platform
              </p>
              <ul className="space-y-2 text-xs font-medium">
                <li>
                  <button
                    onClick={() => scrollToTopAndGo("landing")}
                    className="text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-[#39ff14] transition"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToTopAndGo("offers")}
                    className="text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-[#39ff14] transition"
                  >
                    Explore Live Offers
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToTopAndGo("ml-engine")}
                    className="text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-[#39ff14] transition"
                  >
                    ML Engine &amp; Verifier
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollToTopAndGo(user ? "dashboard" : "auth")}
                    className="text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-[#39ff14] transition"
                  >
                    {user ? "Student Dashboard" : "Sign In / Register"}
                  </button>
                </li>
              </ul>
            </div>

            {/* Glass Status Card */}
            <div className="md:col-span-4 space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-emerald-400">
                System Status
              </p>
              <div className="p-4 rounded-2xl sonar-card border space-y-2 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-100 font-mono font-semibold">
                    <Cpu className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ML Pipeline v2
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-700 dark:text-[#39ff14]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-[#39ff14] animate-pulse" />
                    Operational
                  </span>
                </div>
                <p className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300/80">
                  Engineered &amp; maintained by{" "}
                  <span className="text-zinc-900 dark:text-emerald-300 font-bold">
                    PROJECT:ULTA
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-700 dark:text-zinc-300">
            <p className="font-mono">
              &copy; {new Date().getFullYear()}{" "}
              <span className="font-bold text-zinc-900 dark:text-emerald-300">PROJECT:ULTA</span>.
              All rights reserved.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="btn-slide-neon px-3.5 py-1.5 rounded-lg backdrop-blur-md bg-white/70 dark:bg-emerald-950/60 border border-zinc-300 dark:border-emerald-700/50 inline-flex items-center gap-1 font-mono text-[11px] text-zinc-800 dark:text-emerald-200"
            >
              Back to top <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}