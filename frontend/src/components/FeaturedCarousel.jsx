import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  BookmarkPlus,
  Pause,
  Play,
} from "lucide-react";
import { getOfferImage, FALLBACK_OFFER_IMAGE } from "../utils/offerVisuals";

export default function FeaturedCarousel({ offers = [], onTrackCourse }) {
  const featured = offers.slice(0, 5);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (index >= featured.length && featured.length > 0) {
      setIndex(0);
    }
  }, [featured.length, index]);

  useEffect(() => {
    if (paused || featured.length <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % featured.length);
    }, 4500);
    return () => clearInterval(id);
  }, [paused, featured.length, index]);

  if (featured.length === 0) return null;

  const prev = () => setIndex((i) => (i - 1 + featured.length) % featured.length);
  const next = () => setIndex((i) => (i + 1) % featured.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-3xl border border-zinc-200/80 dark:border-white/15 bg-zinc-950 shadow-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-2xl mb-8"
    >
      {/* Horizontal Lucid Sliding Track */}
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {featured.map((item, i) => {
          const isActive = i === index;
          return (
            <div
              key={item.id}
              className="w-full shrink-0 relative min-h-[380px] sm:min-h-[390px] lg:min-h-[410px] flex items-end lg:items-center p-4 sm:p-7 lg:p-10 pb-16 sm:pb-16 lg:pb-12 overflow-hidden"
            >
              {/* Full-Section Background Photo with Subtle Lucid Zoom */}
              <img
                src={getOfferImage(item)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_OFFER_IMAGE;
                }}
                alt={item.title}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[4500ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />

              {/* Atmospheric Scrim for Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25 dark:from-zinc-950/90 dark:via-zinc-950/50 dark:to-zinc-950/30" />

              {/* Frosted Glassmorphism Content Card */}
              <div
                className={`relative z-10 w-full max-w-2xl rounded-2xl p-5 sm:p-7 backdrop-blur-xl bg-white/80 dark:bg-zinc-950/55 border border-white/50 dark:border-white/15 shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive ? "opacity-100 translate-y-0" : "opacity-60 translate-y-3"
                }`}
              >
                {/* Top Pill Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/75 dark:bg-white/10 backdrop-blur-md border border-white/15 font-mono text-[11px] text-white">
                    <Sparkles className="w-3.5 h-3.5 text-[#39ff14]" />
                    SPOTLIGHT {i + 1}/{featured.length}
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold backdrop-blur-md ${
                      item.is_free
                        ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/35"
                        : "bg-zinc-900/10 dark:bg-white/10 text-zinc-900 dark:text-white border border-zinc-900/15 dark:border-white/20"
                    }`}
                  >
                    {item.is_free
                      ? `100% FREE · SAVE $${item.real_value_saved.toFixed(0)}`
                      : `${item.discount_percent}% OFF · SAVE $${item.real_value_saved.toFixed(0)}`}
                  </span>
                </div>

                {/* Provider & Category */}
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {item.provider} · {item.category}
                </p>

                {/* Title & Description */}
                <h2 className="font-display text-xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 mt-2.5 leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 mt-5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-slide-neon inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border border-transparent font-display font-bold text-xs sm:text-sm"
                  >
                    Claim Spotlight Offer <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => onTrackCourse(item.id)}
                    className="btn-slide-neon inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl backdrop-blur-md bg-white/70 dark:bg-white/10 border border-zinc-900/15 dark:border-white/20 text-zinc-900 dark:text-white font-display font-semibold text-xs"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Glassmorphism Controls Bar */}
      <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-6 z-20 flex items-center gap-2.5 px-3 py-1.5 rounded-2xl backdrop-blur-xl bg-black/50 border border-white/15 shadow-lg">
        <button
          onClick={() => setPaused((p) => !p)}
          className="btn-slide-neon p-1.5 rounded-lg border border-white/15 bg-white/10 text-white"
          title={paused ? "Resume Auto-Scroll" : "Pause Auto-Scroll"}
          aria-label={paused ? "Resume" : "Pause"}
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-1.5 px-1">
          {featured.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === index
                  ? "w-7 bg-[#39ff14]"
                  : "w-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={prev}
            className="btn-slide-neon p-1.5 rounded-lg border border-white/15 bg-white/10 text-white"
            aria-label="Previous featured offer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={next}
            className="btn-slide-neon p-1.5 rounded-lg border border-white/15 bg-white/10 text-white"
            aria-label="Next featured offer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Lucid Auto-Advance Progress Line */}
      {featured.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-20">
          <div
            key={index}
            className={`h-full bg-[#39ff14]/90 carousel-progress ${paused ? "is-paused" : ""}`}
          />
        </div>
      )}
    </section>
  );
}