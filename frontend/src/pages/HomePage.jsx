import React, { useState, useEffect } from "react";
import {
  RefreshCw, Search, Terminal, BookOpen, Wrench, Sparkles,
  Cpu, Palette, Clock, Layers, ArrowUpDown
} from "lucide-react";
import { apiRequest } from "../api/client";
import OfferCard from "../components/OfferCard";
import TypewriterText from "../components/TypewriterText";
import RevealOnScroll from "../components/RevealOnScroll";
import FeaturedCarousel from "../components/FeaturedCarousel";

const QUICK_FILTERS = [
  { id: "all", label: "All Offers", icon: Layers },
  { id: "course", label: "Courses", icon: BookOpen },
  { id: "developer_tool", label: "Developer Tools", icon: Wrench },
  { id: "amenity", label: "Amenity", icon: Sparkles },
  { id: "ai", label: "AI & Data", icon: Cpu },
  { id: "design", label: "Design", icon: Palette },
  { id: "free", label: "Free Only", icon: Sparkles },
  { id: "expiring", label: "Expiring Soon", icon: Clock },
];

const RADAR_PHRASES = [
  "Scanning Coursera, GitHub Education, JetBrains & edX...",
  "Classifying courses, developer tools & campus amenities...",
  "Computing live student savings & discount percentages...",
  "Monitoring offers expiring within 48 hours...",
];

export default function HomePage({ user, onRequireAuth, onToast, refreshNotifications }) {
  const [offers, setOffers] = useState([]);
  const [spotlightOffers, setSpotlightOffers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [scanning, setScanning] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (["course", "developer_tool", "amenity"].includes(activeFilter)) {
        params.append("offer_type", activeFilter);
      } else if (activeFilter === "ai") {
        params.append("category", "AI");
      } else if (activeFilter === "design") {
        params.append("category", "Design");
      } else if (activeFilter === "free") {
        params.append("pricing", "free");
      } else if (activeFilter === "expiring") {
        params.append("expiring_soon", "true");
      }

      if (search.trim()) params.append("search", search.trim());
      params.append("sort", sort);

      const [offersData, statsData, topDeals] = await Promise.all([
        apiRequest(`/offers?${params.toString()}`),
        apiRequest("/offers/stats"),
        apiRequest("/offers?sort=savings"),
      ]);
      setOffers(offersData);
      setStats(statsData);
      setSpotlightOffers(topDeals);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeFilter, sort]);

  useEffect(() => {
    const id = setInterval(loadData, 60000);
    return () => clearInterval(id);
  }, [activeFilter, sort, search]);

  const handleScan = async () => {
    setScanning(true);
    try {
      const res = await apiRequest("/offers/scan", { method: "POST" });
      await loadData();
      if (user) refreshNotifications();
      onToast(
        res.newly_added > 0
          ? `Radar detected ${res.newly_added} new offer(s) & sent ${res.notifications_sent} alert(s).`
          : "Radar scan complete. All feeds synced."
      );
    } catch (e) {
      onToast(e.message);
    } finally {
      setScanning(false);
    }
  };

  const handleWishlist = async (offerId) => {
    if (!user) return onRequireAuth();
    await apiRequest("/dashboard/wishlist", {
      method: "POST",
      body: JSON.stringify({ offer_id: offerId }),
    });
    onToast("Added to Wishlist. Alerts active for expiration & drops.");
  };

  const handleTrackCourse = async (offerId) => {
    if (!user) return onRequireAuth();
    await apiRequest("/dashboard/courses", {
      method: "POST",
      body: JSON.stringify({ offer_id: offerId, status: "Enrolled" }),
    });
    onToast("Saved to your Dashboard tracker.");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Hero */}
      <RevealOnScroll>
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200 dark:border-emerald-900/50">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#05180f] border border-zinc-200 dark:border-emerald-900/50">
              <Terminal className="w-3.5 h-3.5 text-zinc-600 dark:text-emerald-400 shrink-0" />
              <TypewriterText phrases={RADAR_PHRASES} />
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.08]">
              Verified Student Offers, Tracked in Real Time.
            </h1>
            <p className="text-sm text-zinc-600 dark:text-emerald-100/70 leading-relaxed">
              Automated machine learning pipeline gathering free courses, developer tools, and campus
              amenities with live value calculation and expiry alerts.
            </p>
          </div>

          <button
            onClick={handleScan}
            disabled={scanning}
            className="btn-slide-neon inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-bold text-sm disabled:opacity-50 self-start lg:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
            {scanning ? "Scanning..." : "Sync Live Radar"}
          </button>
        </section>
      </RevealOnScroll>

      {/* Live Telemetry Bar */}
      {stats && (
        <RevealOnScroll delay={80}>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6">
            <div className="p-4 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-xl">
              <p className="font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/60">
                Live Value Available
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                ${stats.total_live_value_saved.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-xl">
              <p className="font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/60">
                100% Free
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {stats.free_offers}
              </p>
            </div>
            <div className="p-4 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-xl">
              <p className="font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/60">
                Discounted
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {stats.discounted_offers}
              </p>
            </div>
            <div className="p-4 rounded-xl sonar-card border transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-xl">
              <p className="font-mono text-[11px] uppercase text-zinc-500 dark:text-emerald-200/60">
                Expiring &lt;48h
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {stats.expiring_soon_count}
              </p>
            </div>
          </section>
        </RevealOnScroll>
      )}

      {/* Full-Bleed Glassmorphism Spotlight Carousel */}
      <RevealOnScroll delay={140}>
        <FeaturedCarousel offers={spotlightOffers} onTrackCourse={handleTrackCourse} />
      </RevealOnScroll>

      {/* Full-Width Category Filter Buttons */}
      <RevealOnScroll delay={180}>
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-center gap-2 mb-5">
          {QUICK_FILTERS.map(({ id, label, icon: Icon }) => {
            const active = activeFilter === id;
            return (
              <button
                key={id}
                onClick={() => setActiveFilter(id)}
                className={`btn-slide-neon lg:flex-auto inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-display font-semibold border whitespace-nowrap ${
                  active
                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50"
                    : "sonar-card text-zinc-700 dark:text-emerald-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {label}
              </button>
            );
          })}
        </section>
      </RevealOnScroll>

      {/* Search & Sort Bar */}
      <RevealOnScroll delay={220}>
        <section className="flex flex-col sm:flex-row gap-3 mb-7">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadData();
            }}
            className="flex-1 flex gap-2 min-w-0"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Python, GitHub, Figma, Coursera..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#04140c] border border-zinc-200 dark:border-emerald-900/50 text-base sm:text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="btn-slide-neon px-4 py-2 rounded-xl border border-zinc-200 dark:border-emerald-900/60 bg-white dark:bg-[#04140c] text-zinc-800 dark:text-emerald-100 text-sm font-display font-semibold shrink-0"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#04140c] border border-zinc-200 dark:border-emerald-900/50 text-sm text-zinc-800 dark:text-white focus:outline-none"
            >
              <option value="newest">Newest Discovered</option>
              <option value="savings">Highest Savings ($)</option>
              <option value="discount">Biggest Discount (%)</option>
              <option value="expiring">Expiring Soonest</option>
            </select>
          </div>
        </section>
      </RevealOnScroll>

      {/* Offers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-2xl border border-zinc-200 dark:border-emerald-900/40 bg-zinc-100/70 dark:bg-emerald-950/30 animate-pulse"
            />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-zinc-300 dark:border-emerald-900/50 rounded-2xl">
          <p className="font-display text-base font-bold text-zinc-700 dark:text-zinc-300">
            No matching student offers found.
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Try switching filters or clicking &ldquo;Sync Live Radar&rdquo; to discover new deals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {offers.map((offer, idx) => (
            <RevealOnScroll key={offer.id} delay={(idx % 3) * 80}>
              <OfferCard
                offer={offer}
                onWishlist={handleWishlist}
                onTrackCourse={handleTrackCourse}
              />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </main>
  );
}