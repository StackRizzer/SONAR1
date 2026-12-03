import React, { useEffect, useState } from "react";
import {
  ArrowRight, Cpu, Radar, Sparkles, UserPlus, Compass,
  ShieldCheck, Bell, Zap, Bot, CheckCircle2
} from "lucide-react";
import { apiRequest } from "../api/client";
import { getOfferImage, FALLBACK_OFFER_IMAGE } from "../utils/offerVisuals";
import RevealOnScroll from "../components/RevealOnScroll";
import SonarLogo from "../components/SonarLogo";

const FALLBACK_SHOWCASE_ROW_1 = [
  { id: "s1", title: "GitHub Student Pack", provider: "GitHub Education", tag: "FREE · $250", wide: true, img: "https://images.unsplash.com/photo-1566241440091-ec10de8db2e1?auto=format&fit=crop&w=900&q=80" },
  { id: "s2", title: "JetBrains All Products", provider: "JetBrains", tag: "FREE · $289", wide: false, img: "https://images.unsplash.com/photo-1774901128283-64c62117216a?auto=format&fit=crop&w=900&q=80" },
  { id: "s3", title: "Coursera Plus & ML Track", provider: "Coursera", tag: "50% OFF", wide: true, img: "https://images.unsplash.com/photo-1769794371055-54436b54577e?auto=format&fit=crop&w=900&q=80" },
  { id: "s4", title: "Figma Education Suite", provider: "Figma", tag: "FREE · $144", wide: false, img: "https://images.unsplash.com/photo-1741466071728-cc5691bfb535?auto=format&fit=crop&w=900&q=80" },
  { id: "s5", title: "Azure for Students", provider: "Microsoft", tag: "$100 CREDIT", wide: true, img: "https://images.unsplash.com/photo-1752742111841-f490c48aa668?auto=format&fit=crop&w=900&q=80" },
];

const FALLBACK_SHOWCASE_ROW_2 = [
  { id: "s6", title: "100 Days of Python", provider: "Udemy", tag: "FREE COUPON", wide: false, img: "https://images.unsplash.com/photo-1794908471624-3c6bc2b0e03a?auto=format&fit=crop&w=900&q=80" },
  { id: "s7", title: "Adobe Creative Cloud", provider: "Adobe", tag: "60% OFF", wide: true, img: "https://images.unsplash.com/photo-1668028758338-0bd7a73f22da?auto=format&fit=crop&w=900&q=80" },
  { id: "s8", title: "Notion Plus Education", provider: "Notion", tag: "FREE · $96", wide: false, img: "https://images.unsplash.com/photo-1779444480590-9bf6f021d5d4?auto=format&fit=crop&w=900&q=80" },
  { id: "s9", title: "AI Research Assistant", provider: "Perplexity Pro", tag: "STUDENT DEAL", wide: true, img: "https://images.unsplash.com/photo-1774901128187-22df3f261ad8?auto=format&fit=crop&w=900&q=80" },
  { id: "s10", title: "CS50x Computer Science", provider: "Harvard / edX", tag: "FREE · $199", wide: false, img: "https://images.unsplash.com/photo-1764096534662-a194a348c4a0?auto=format&fit=crop&w=900&q=80" },
];

const DATA_SOURCE_ROWS = [
  ["GitHub Education", "Coursera", "edX", "JetBrains", "Figma", "Microsoft Azure", "AWS Educate"],
  ["Udemy", "freeCodeCamp", "Harvard CS50", "MIT OCW", "Khan Academy", "DataCamp", "Codecademy"],
  ["Adobe CC", "Canva Edu", "Notion", "Perplexity", "Google Cloud", "Kaggle", "Hugging Face"],
  ["DigitalOcean", "Namecheap", "Spotify Student", "Grammarly", "DeepLearning.AI", "Unity Student", "Autodesk"],
];

export default function LandingPage({ user, onExplore, onSignUp, onOpenMlEngine, onOpenUlta }) {
  const [liveOffers, setLiveOffers] = useState([]);

  useEffect(() => {
    apiRequest("/offers")
      .then((offersData) => setLiveOffers(offersData || []))
      .catch(() => {});
  }, []);

  const mapOfferToTile = (o, idx) => ({
    id: o.id,
    title: o.title,
    provider: o.provider,
    tag: o.is_free ? `FREE · $${o.real_value_saved.toFixed(0)}` : `${o.discount_percent}% OFF`,
    wide: idx % 2 === 0,
    img: getOfferImage(o),
  });

  const row1Base =
    liveOffers.length >= 4
      ? liveOffers.filter((_, i) => i % 2 === 0).map(mapOfferToTile)
      : FALLBACK_SHOWCASE_ROW_1;
  const row2Base =
    liveOffers.length >= 4
      ? liveOffers.filter((_, i) => i % 2 === 1).map(mapOfferToTile)
      : FALLBACK_SHOWCASE_ROW_2;

  const repeatForLoop = (arr) => {
    let base = [...arr];
    while (base.length < 5) base = [...base, ...arr];
    return [...base, ...base];
  };

  const row1Loop = repeatForLoop(row1Base);
  const row2Loop = repeatForLoop(row2Base);

  return (
    <div className="w-full">
      {/* ==================== 1. HERO + DEEP EMERALD GRADIENT + DOTS ==================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#020805] via-[#062215] to-[#03120b] text-white">
        <div className="absolute inset-0 dot-matrix-green pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 35%, rgba(16, 185, 129, 0.25) 0%, rgba(4, 120, 87, 0.14) 48%, transparent 80%)",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-14 sm:pt-20 sm:pb-20 text-center flex flex-col items-center">
          <RevealOnScroll>
            <div className="flex flex-col items-center gap-3 mb-7">
              <div className="inline-flex items-center gap-2.5">
                <SonarLogo className="w-8 h-8" />
                <span className="font-logo font-extrabold text-xl sm:text-2xl tracking-[0.24em] text-white">
                  SONAR
                </span>
              </div>

              <p className="font-display text-xs sm:text-sm font-medium tracking-wide text-emerald-100/80">
                AI-Powered Student Offer &amp; Course Discovery Radar
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={80}>
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[4.5rem] leading-[1.06] tracking-tight text-white max-w-4xl mx-auto">
              We{" "}
              <span className="font-serif italic font-bold text-emerald-400">
                Discover
              </span>{" "}
              Offers That
              <span className="block mt-2 sm:mt-3">
                Unlock{" "}
                <span className="inline-flex items-center align-middle mx-1.5 sm:mx-2 -space-x-2">
                  <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-emerald-600 text-white border-2 border-[#04140c] flex items-center justify-center shadow-lg">
                    <Radar className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                  <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-zinc-900 text-[#39ff14] border-2 border-[#04140c] flex items-center justify-center shadow-lg">
                    <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                  <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white text-emerald-700 border-2 border-[#04140c] flex items-center justify-center shadow-lg">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </span>{" "}
                <span className="font-serif italic font-bold text-emerald-400">
                  Futures
                </span>
              </span>
            </h1>
          </RevealOnScroll>

          <RevealOnScroll delay={160}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                onClick={onSignUp}
                className="btn-slide-neon min-h-[48px] px-7 py-3 rounded-xl bg-emerald-700 text-white border border-emerald-500/50 font-display font-bold text-sm sm:text-base tracking-wide inline-flex items-center gap-2 shadow-xl"
              >
                <UserPlus className="w-4 h-4" />
                {user ? "MY DASHBOARD" : "SIGN UP"}
              </button>

              <button
                onClick={onExplore}
                className="btn-slide-neon min-h-[48px] px-7 py-3 rounded-xl bg-white text-zinc-950 border border-white/20 font-display font-bold text-sm sm:text-base inline-flex items-center gap-2 shadow-xl"
              >
                <Compass className="w-4 h-4" />
                Explore
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </RevealOnScroll>
        </div>

        {/* ==================== 2. TWO-ROW OPPOSITE-SLIDING VISUAL SHOWCASE (SEAMLESS FADE) ==================== */}
        <div className="relative z-10 pb-16 pt-2 marquee-group fade-mask-x space-y-4 overflow-hidden">
          <div className="marquee-left">
            {row1Loop.map((tile, i) => (
              <button
                key={`r1-${tile.id}-${i}`}
                onClick={onExplore}
                className={`group relative mr-4 shrink-0 h-44 sm:h-52 ${
                  tile.wide ? "w-[280px] sm:w-[380px]" : "w-[210px] sm:w-[260px]"
                } rounded-2xl overflow-hidden border border-emerald-500/20 bg-emerald-950 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
              >
                <img
                  src={tile.img}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_OFFER_IMAGE;
                  }}
                  alt={tile.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white drop-shadow">
                    {tile.provider}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/15 font-mono text-[10px] text-[#39ff14]">
                    {tile.tag}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-display font-bold text-sm sm:text-base text-white line-clamp-1">
                    {tile.title}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="marquee-right">
            {row2Loop.map((tile, i) => (
              <button
                key={`r2-${tile.id}-${i}`}
                onClick={onExplore}
                className={`group relative mr-4 shrink-0 h-44 sm:h-52 ${
                  tile.wide ? "w-[280px] sm:w-[370px]" : "w-[215px] sm:w-[270px]"
                } rounded-2xl overflow-hidden border border-emerald-500/20 bg-emerald-950 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
              >
                <img
                  src={tile.img}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_OFFER_IMAGE;
                  }}
                  alt={tile.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-white drop-shadow">
                    {tile.provider}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/15 font-mono text-[10px] text-emerald-300">
                    {tile.tag}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-display font-bold text-sm sm:text-base text-white line-clamp-1">
                    {tile.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. MOVING 4-ROW DATA SOURCES (4-SIDE SEAMLESS FADE) ==================== */}
      <section className="relative py-16 sm:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <RevealOnScroll>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400 mb-2">
              Continuous Multi-Source Ingestion
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Gathering live data from 28+ of the world&apos;s top platforms
            </h2>
          </RevealOnScroll>
        </div>

        {/* Full-Width 4-Side Fade Mask (Zero Rectangular Lines) */}
        <div className="mt-10 sm:mt-12 w-full fade-mask-y">
          <div className="w-full marquee-group fade-mask-x space-y-6 py-2">
            {DATA_SOURCE_ROWS.map((row, rIdx) => {
              const half = [...row, ...row];
              const fullLoop = [...half, ...half];
              const dirClass = rIdx % 2 === 0 ? "marquee-left" : "marquee-right";

              return (
                <div key={rIdx} className="overflow-hidden py-1">
                  <div className={dirClass}>
                    {fullLoop.map((brand, bIdx) => (
                      <button
                        key={`${brand}-${bIdx}`}
                        onClick={onExplore}
                        className="mx-6 sm:mx-10 shrink-0 font-display font-bold text-sm sm:text-lg tracking-tight text-zinc-500 dark:text-emerald-200/45 hover:text-zinc-900 dark:hover:text-[#39ff14] transition-colors duration-200 whitespace-nowrap"
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 4. WHAT SETS SONAR APART (FROSTED GLASS BENTO GRID) ==================== */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealOnScroll>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                  What Sets Us Apart
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-1">
                  Why SONAR? Because Your{" "}
                  <span className="font-serif italic text-emerald-700 dark:text-emerald-400">
                    Growth
                  </span>{" "}
                  Is Our Mission.
                </h2>
              </div>
              <button
                onClick={onOpenMlEngine}
                className="btn-slide-neon self-start md:self-auto px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2"
              >
                Explore AI Capabilities <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <RevealOnScroll delay={60} className="md:col-span-7">
              <div className="h-full p-6 sm:p-7 rounded-3xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-xs mb-4 border border-emerald-500/20">
                    <Cpu className="w-3.5 h-3.5" /> TF-IDF + LogisticRegression Pipeline
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                    Automated ML Classification &amp; Real Savings
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300/80 mt-2 leading-relaxed">
                    Every discovered deal is vectorized, classified into Courses, Developer Tools, or
                    Amenities, and priced automatically so you see exact dollar value saved.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 mt-6">
                  {["COURSES", "DEV TOOLS", "AMENITIES", "REAL-TIME PRICING"].map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md font-mono text-[11px] bg-zinc-100/80 dark:bg-emerald-950/60 border border-zinc-200 dark:border-emerald-800/50 text-zinc-700 dark:text-emerald-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={120} className="md:col-span-5">
              <div className="h-full p-6 sm:p-7 rounded-3xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-100/80 dark:bg-emerald-950/60 text-zinc-800 dark:text-emerald-300 font-mono text-xs mb-4 border border-zinc-200 dark:border-emerald-800/50">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> 0–100 Trust Gate
                  </div>
                  <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                    ML Legitimacy Judge
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300/80 mt-2 leading-relaxed">
                    Paste any offer URL you find online. Our anti-spam model checks HTTPS, domain
                    reputation, and scam signals before auto-publishing.
                  </p>
                </div>
                <button
                  onClick={onOpenMlEngine}
                  className="btn-slide-neon mt-6 w-full py-2.5 px-4 rounded-xl border border-zinc-300 dark:border-emerald-700/60 bg-white/70 dark:bg-emerald-950/50 text-zinc-900 dark:text-emerald-100 font-display font-semibold text-xs inline-flex items-center justify-center gap-1.5"
                >
                  Test a Link in ML Engine <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={160} className="md:col-span-5">
              <div className="h-full p-6 sm:p-7 rounded-3xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-xs mb-4 border border-amber-500/20">
                  <Bell className="w-3.5 h-3.5" /> 48h Expiry Radar
                </div>
                <h3 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                  Wishlist Keyword Watchers
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300/80 mt-2 leading-relaxed">
                  Watch keywords like &ldquo;Python&rdquo;, &ldquo;AWS&rdquo;, or &ldquo;Figma&rdquo;
                  and get alerted the moment a matching free deal drops or nears expiration.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={220} className="md:col-span-7">
              <div className="h-full p-6 sm:p-7 rounded-3xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-100/80 dark:bg-emerald-950/60 text-zinc-800 dark:text-emerald-300 font-mono text-xs mb-4 border border-zinc-200 dark:border-emerald-800/50">
                    <Bot className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> ULTA AI Assistant
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                    Intelligent Student Guidance On-Demand
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300/80 mt-2 leading-relaxed">
                    Ask ULTA about free courses, claiming perks without a .edu email, expiring deals,
                    or exact technical details about SONAR&apos;s ML pipeline.
                  </p>
                </div>
                <button
                  onClick={onOpenUlta}
                  className="btn-slide-neon mt-6 self-start px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-xs inline-flex items-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5" /> Ask ULTA AI Now
                </button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ==================== 5. DEEP EMERALD GLASS CLOSING CTA ==================== */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealOnScroll>
            <div className="relative overflow-hidden rounded-3xl p-8 sm:p-14 sonar-card border text-zinc-900 dark:text-white shadow-2xl">
              <div className="absolute inset-0 dot-matrix-green opacity-40 pointer-events-none" />
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-emerald-700 dark:text-[#39ff14] mb-3">
                  <CheckCircle2 className="w-4 h-4" /> Ready When You Are
                </span>
                <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                  Start Saving on Courses &amp; Tools{" "}
                  <span className="font-serif italic text-emerald-700 dark:text-emerald-300">Today.</span>
                </h2>
                <p className="text-sm text-zinc-600 dark:text-emerald-100/80 mt-3 leading-relaxed">
                  Explore every live verified student offer or create your free workspace to track
                  courses and get instant expiration alerts.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    onClick={onExplore}
                    className="btn-slide-neon min-h-[46px] px-6 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 border border-transparent font-display font-bold text-sm inline-flex items-center gap-2"
                  >
                    Explore Live Offers <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onSignUp}
                    className="btn-slide-neon min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-700 text-white border border-emerald-500/40 font-display font-bold text-sm inline-flex items-center gap-2"
                  >
                    {user ? "Go to Dashboard" : "Create Free Account"}
                  </button>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}