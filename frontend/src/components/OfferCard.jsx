import React, { useEffect, useState } from "react";
import { Clock, ArrowUpRight, Heart, BookmarkPlus } from "lucide-react";
import { getOfferImage, FALLBACK_OFFER_IMAGE } from "../utils/offerVisuals";

function formatCountdown(expiresAt) {
  if (!expiresAt) return null;
  const iso = expiresAt.endsWith("Z") ? expiresAt : `${expiresAt}Z`;
  const diffMs = new Date(iso).getTime() - Date.now();
  if (diffMs <= 0) return { label: "Expired", urgent: true };

  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const days = Math.floor(hours / 24);

  if (hours < 48) {
    return { label: `${hours}h ${mins}m left`, urgent: true };
  }
  return { label: `${days}d remaining`, urgent: false };
}

const TYPE_LABELS = {
  course: "Course",
  developer_tool: "Developer Tool",
  amenity: "Amenity",
};

export default function OfferCard({ offer, onWishlist, onTrackCourse }) {
  const [countdown, setCountdown] = useState(() => formatCountdown(offer.expires_at));

  useEffect(() => {
    setCountdown(formatCountdown(offer.expires_at));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(offer.expires_at));
    }, 60000);
    return () => clearInterval(timer);
  }, [offer.expires_at]);

  return (
    <article className="group min-w-0 sonar-card border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-950/35">
      <div>
        {/* Offer Cover Photo */}
        <div className="relative h-40 w-full overflow-hidden bg-[#020a06]">
          <img
            src={getOfferImage(offer)}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_OFFER_IMAGE;
            }}
            alt={offer.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />

          {/* Floating Photo Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md font-mono text-[11px] font-semibold backdrop-blur-md ${
                offer.is_free
                  ? "bg-emerald-500/90 text-zinc-950"
                  : "bg-black/75 text-white border border-white/20"
              }`}
            >
              {offer.is_free ? "FREE" : `${offer.discount_percent}% OFF`}
            </span>

            <span className="px-2 py-0.5 rounded-md font-mono text-[10px] bg-black/70 text-emerald-200 backdrop-blur-md border border-emerald-500/25">
              {Math.round(offer.ml_confidence * 100)}% ML
            </span>
          </div>

          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-200 truncate">
              {offer.provider} · {offer.category}
            </span>
            <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-white/15 text-white backdrop-blur-md shrink-0">
              {TYPE_LABELS[offer.offer_type] || offer.offer_type}
            </span>
          </div>
        </div>

        {/* Text Body */}
        <div className="p-4 sm:p-5 pb-0">
          <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white leading-snug mb-2 break-words">
            {offer.title}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-300/80 leading-relaxed line-clamp-3 mb-4 break-words">
            {offer.description}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5 pt-0">
        {/* Live Pricing Box */}
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#020a06]/85 border border-zinc-200/80 dark:border-emerald-900/45 mb-3">
          <div>
            <p className="text-[10px] font-mono uppercase text-zinc-500">Student Price</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-bold text-zinc-900 dark:text-white">
                {offer.is_free ? "$0.00" : `$${offer.discounted_price.toFixed(2)}`}
              </span>
              {offer.original_price > 0 && (
                <span className="font-mono text-xs text-zinc-400 line-through">
                  ${offer.original_price.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-mono uppercase text-zinc-500">Value Saved</p>
            <p className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
              +${offer.real_value_saved.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Countdown */}
        {countdown && (
          <div
            className={`flex items-center gap-1.5 font-mono text-[11px] mb-3.5 ${
              countdown.urgent
                ? "text-amber-600 dark:text-amber-400 font-medium"
                : "text-zinc-500 dark:text-emerald-200/60"
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{countdown.urgent ? `Expiring soon · ${countdown.label}` : countdown.label}</span>
          </div>
        )}

        {/* Sliding Hover Action Buttons */}
        <div className="flex items-center gap-2">
          <a
            href={offer.url}
            target="_blank"
            rel="noreferrer"
            className="btn-slide-neon flex-1 min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40 font-display font-semibold text-xs"
          >
            Claim Offer <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={() => onTrackCourse(offer.id)}
            className="btn-slide-neon min-h-[40px] min-w-[40px] flex items-center justify-center p-2 rounded-xl border border-zinc-200 dark:border-emerald-900/60 bg-white dark:bg-[#04140c] text-zinc-700 dark:text-emerald-200"
            title="Track in Dashboard"
          >
            <BookmarkPlus className="w-4 h-4" />
          </button>
          <button
            onClick={() => onWishlist(offer.id)}
            className="btn-slide-neon min-h-[40px] min-w-[40px] flex items-center justify-center p-2 rounded-xl border border-zinc-200 dark:border-emerald-900/60 bg-white dark:bg-[#04140c] text-zinc-700 dark:text-emerald-200"
            title="Add to Wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}