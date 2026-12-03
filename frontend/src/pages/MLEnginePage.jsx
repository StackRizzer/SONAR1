import React, { useEffect, useState } from "react";
import {
  Cpu, Globe, ShieldCheck, Sparkles, AlertTriangle, CheckCircle2,
  XCircle, ArrowRight, Database, Layers, Zap
} from "lucide-react";
import { apiRequest } from "../api/client";
import RevealOnScroll from "../components/RevealOnScroll";

const PIPELINE_STAGES = [
  {
    id: 0,
    step: "01",
    title: "URL Scraper & Metadata Extractor",
    icon: Globe,
    summary: "Fetches HTML OpenGraph tags, page title, description, and domain structure.",
    details:
      "When you paste a link from any website, SONAR's httpx + BeautifulSoup worker inspects <title>, <meta description>, and og:site_name, combining scraped metadata with any context you supply.",
  },
  {
    id: 1,
    step: "02",
    title: "TF-IDF NLP Classification",
    icon: Cpu,
    summary: "Vectorizes 1–2 word n-grams and predicts Course, Developer Tool, or Amenity.",
    details:
      "Your input text is transformed into sparse TF-IDF feature vectors and scored by two LogisticRegression models to classify both Offer Type and Domain Category with calibrated probability confidence.",
  },
  {
    id: 2,
    step: "03",
    title: "Price & Real-Value Parser",
    icon: Layers,
    summary: "Extracts dollar figures, computes discount %, and calculates real savings.",
    details:
      "Regex and semantic free-offer rules detect original price vs. student price, verify 100% free status, and calculate exact savings shown across the Explore feed.",
  },
  {
    id: 3,
    step: "04",
    title: "Legitimacy Judge & Auto-Publish",
    icon: ShieldCheck,
    summary: "Scores trust (0–100) and automatically publishes verified deals to SONAR.",
    details:
      "Combines a third ML Anti-Spam LogisticRegression model with HTTPS verification, trusted academic/tech domain matching, red-flag keyword filtering, and SHA-256 deduplication. Verified offers go live immediately and trigger user alerts.",
  },
];

const TEST_PRESETS = [
  {
    label: "Test Legit Free Course",
    data: {
      url: "https://www.khanacademy.org/computing/computer-science",
      title: "Khan Academy Computer Science & Algorithms Track",
      provider: "Khan Academy",
      description: "Free interactive computer science and programming fundamentals course for students.",
      original_price: "99",
      discounted_price: "0",
    },
  },
  {
    label: "Test Legit Dev Tool",
    data: {
      url: "https://education.github.com/students",
      title: "GitHub Codespaces & Copilot Student Workspace",
      provider: "GitHub",
      description: "Free cloud dev environment and AI coding assistant developer tool for verified students.",
      original_price: "120",
      discounted_price: "0",
    },
  },
  {
    label: "Test Scam / Unsafe Link",
    data: {
      url: "http://free-cracked-accounts.xyz/claim",
      title: "Download Cracked Adobe Photoshop Keygen + Free Bitcoin Bonus",
      provider: "Unknown",
      description: "Urgent DM on Telegram or wire transfer $5 to unlock hacked lifetime software.",
      original_price: "500",
      discounted_price: "0",
    },
  },
];

export default function MLEnginePage({ onGoToExplore, onToast, refreshNotifications }) {
  const [info, setInfo] = useState(null);
  const [activeStage, setActiveStage] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    url: "",
    title: "",
    provider: "",
    description: "",
    original_price: "",
    discounted_price: "",
  });

  useEffect(() => {
    apiRequest("/ml/info").then(setInfo).catch(() => {});
  }, []);

  const applyPreset = (preset) => {
    setForm(preset.data);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const payload = {
        url: form.url.trim(),
        title: form.title.trim() || null,
        provider: form.provider.trim() || null,
        description: form.description.trim() || null,
        original_price: form.original_price !== "" ? parseFloat(form.original_price) : null,
        discounted_price: form.discounted_price !== "" ? parseFloat(form.discounted_price) : null,
      };
      const res = await apiRequest("/ml/evaluate", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setResult(res);
      if (res.verdict === "VERIFIED_PUBLISHED") {
        refreshNotifications?.();
        onToast("Offer verified by ML Engine and automatically published to SONAR!");
      } else if (res.verdict === "REJECTED_UNSAFE") {
        onToast("Blocked by ML Legitimacy Judge — unsafe or spam signals detected.");
      } else {
        onToast("This offer already exists in SONAR.");
      }
    } catch (err) {
      onToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <RevealOnScroll>
        <section className="border-b border-zinc-200 dark:border-emerald-900/50 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#05180f] border border-zinc-200 dark:border-emerald-900/50 font-mono text-[11px] text-zinc-600 dark:text-emerald-300 mb-3">
              <Cpu className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
              INTERACTIVE MACHINE LEARNING PIPELINE
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Inside SONAR&apos;s ML Engine
            </h1>
            <p className="text-sm text-zinc-600 dark:text-emerald-100/70 mt-2 leading-relaxed">
              Explore how SONAR classifies offers and filters out scams—or submit any free or
              discounted student offer you found online for real-time verification and automatic publishing.
            </p>
          </div>

          {info && (
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 shrink-0">
              <div className="min-w-0 px-3 sm:px-3.5 py-2.5 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">N-Gram Vocab</p>
                <p className="font-mono text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                  {info.vocabulary_size}
                </p>
              </div>
              <div className="min-w-0 px-3 sm:px-3.5 py-2.5 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">Min Trust</p>
                <p className="font-mono text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                  {info.verification_threshold}/100
                </p>
              </div>
              <div className="min-w-0 px-3 sm:px-3.5 py-2.5 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">Trusted Hosts</p>
                <p className="font-mono text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                  {info.trusted_domains_count}+
                </p>
              </div>
            </div>
          )}
        </section>
      </RevealOnScroll>

      <RevealOnScroll delay={80}>
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
              How the Model Works (Click a stage to inspect)
            </h2>
            {info && (
              <span className="hidden md:inline font-mono text-xs text-zinc-500 dark:text-emerald-200/60">
                {info.architecture}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PIPELINE_STAGES.map((stage) => {
              const Icon = stage.icon;
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  onClick={() => setActiveStage(stage.id)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-xl ${
                    active
                      ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50 shadow-lg"
                      : "sonar-card"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs opacity-70">{stage.step}</span>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm mb-1">{stage.title}</h3>
                  <p className={`text-xs leading-relaxed ${active ? "opacity-90" : "text-zinc-500 dark:text-emerald-100/70"}`}>
                    {stage.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl sonar-card border flex items-start gap-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-400/80">
                Stage {PIPELINE_STAGES[activeStage].step} Deep-Dive
              </p>
              <p className="text-sm text-zinc-700 dark:text-zinc-200 mt-1 leading-relaxed break-words">
                {PIPELINE_STAGES[activeStage].details}
              </p>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll delay={140}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 min-w-0 sonar-card border rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Submit a Student Offer to the ML Engine
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-emerald-100/70 mb-4 leading-relaxed">
              Spotted a free course or discount elsewhere? Paste the URL below. Our model will track it,
              verify legitimacy, and publish it automatically if trusted.
            </p>

            <div className="flex flex-wrap gap-2 mb-5">
              {TEST_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="btn-slide-neon px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-emerald-900/60 bg-zinc-50 dark:bg-[#020a06] font-mono text-[11px] text-zinc-700 dark:text-emerald-200"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                  Offer URL *
                </label>
                <input
                  type="url"
                  required
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://example.com/student-offer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                    Title (Optional — auto-scraped)
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Python Bootcamp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                    Provider (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
                    placeholder="e.g. Coursera, GitHub"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                  Description (Optional — improves NLP accuracy)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Paste details about the free offer or student discount..."
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                    Original Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.original_price}
                    onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                    placeholder="99.00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/70 mb-1">
                    Student Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.discounted_price}
                    onChange={(e) => setForm({ ...form, discounted_price: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-slide-neon w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Cpu className={`w-4 h-4 ${submitting ? "animate-spin" : ""}`} />
                {submitting ? "Running ML Verification..." : "Analyze, Judge & Auto-Publish"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 min-w-0 sonar-card border rounded-2xl p-5 sm:p-6 min-h-[430px] flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                <Sparkles className="w-8 h-8 text-emerald-500/70 mb-3" />
                <p className="font-display font-bold text-base text-zinc-800 dark:text-white">
                  ML Telemetry Console Ready
                </p>
                <p className="text-xs text-zinc-500 dark:text-emerald-100/60 max-w-sm mt-1">
                  Submit an offer URL or click one of the test presets on the left to inspect live
                  classification probabilities, legitimacy scoring, and automated publishing.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div
                  className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                    result.verdict === "VERIFIED_PUBLISHED"
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : result.verdict === "DUPLICATE_EXISTS"
                      ? "bg-amber-500/10 border-amber-500/30"
                      : "bg-rose-500/10 border-rose-500/30"
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {result.verdict === "VERIFIED_PUBLISHED" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : result.verdict === "DUPLICATE_EXISTS" ? (
                      <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold uppercase text-zinc-900 dark:text-white">
                        {result.verdict === "VERIFIED_PUBLISHED"
                          ? "Verified & Auto-Published"
                          : result.verdict === "DUPLICATE_EXISTS"
                          ? "Already Tracked in SONAR"
                          : "Blocked by ML Legitimacy Judge"}
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 break-words">
                        {result.extracted_title} ({result.extracted_provider})
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-lg font-bold text-zinc-900 dark:text-white shrink-0">
                    {result.legitimacy_score}/100
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="min-w-0 p-3 rounded-xl bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45">
                    <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">Classified Type</p>
                    <p className="font-mono text-xs font-bold text-zinc-900 dark:text-white mt-0.5 truncate">
                      {result.offer_type}
                    </p>
                  </div>
                  <div className="min-w-0 p-3 rounded-xl bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45">
                    <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">Category</p>
                    <p className="font-mono text-xs font-bold text-zinc-900 dark:text-white mt-0.5 truncate">
                      {result.category}
                    </p>
                  </div>
                  <div className="min-w-0 p-3 rounded-xl bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45">
                    <p className="font-mono text-[10px] uppercase text-zinc-500 truncate">Price Verdict</p>
                    <p className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                      {result.pricing.is_free
                        ? "100% FREE"
                        : `${result.pricing.discount_percent}% OFF`}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase text-zinc-500">
                    Verification Signal Breakdown
                  </p>
                  {result.signals.map((sig, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200 dark:border-emerald-900/45 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{sig.label}</p>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 break-words">{sig.detail}</p>
                      </div>
                      <span
                        className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded shrink-0 ${
                          sig.status === "pass"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : sig.status === "warn"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {sig.status}
                      </span>
                    </div>
                  ))}
                </div>

                {result.verdict === "VERIFIED_PUBLISHED" && (
                  <button
                    onClick={onGoToExplore}
                    className="btn-slide-neon w-full min-h-[42px] py-2.5 px-4 rounded-xl border border-zinc-300 dark:border-emerald-700/60 bg-white dark:bg-[#020a06] text-zinc-900 dark:text-white font-display font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    View Live in Explore Feed ({result.notifications_sent} alert(s) sent)
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </RevealOnScroll>
    </main>
  );
}