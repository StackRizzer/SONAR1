const PHOTOS = {
  github: "https://images.unsplash.com/photo-1566241440091-ec10de8db2e1?auto=format&fit=crop&w=900&q=80",
  python: "https://images.unsplash.com/photo-1794908471624-3c6bc2b0e03a?auto=format&fit=crop&w=900&q=80",
  code: "https://images.unsplash.com/photo-1774901128283-64c62117216a?auto=format&fit=crop&w=900&q=80",
  ai: "https://images.unsplash.com/photo-1774901128187-22df3f261ad8?auto=format&fit=crop&w=900&q=80",
  cloud: "https://images.unsplash.com/photo-1752742111841-f490c48aa668?auto=format&fit=crop&w=900&q=80",
  design: "https://images.unsplash.com/photo-1741466071728-cc5691bfb535?auto=format&fit=crop&w=900&q=80",
  creative: "https://images.unsplash.com/photo-1668028758338-0bd7a73f22da?auto=format&fit=crop&w=900&q=80",
  study: "https://images.unsplash.com/photo-1769794371055-54436b54577e?auto=format&fit=crop&w=900&q=80",
  nightStudy: "https://images.unsplash.com/photo-1764096534662-a194a348c4a0?auto=format&fit=crop&w=900&q=80",
  productivity: "https://images.unsplash.com/photo-1779444480590-9bf6f021d5d4?auto=format&fit=crop&w=900&q=80",
  desk: "https://images.unsplash.com/photo-1768219565623-501f93ae384b?auto=format&fit=crop&w=900&q=80",
};

export const FALLBACK_OFFER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
      </defs>
      <rect width="800" height="400" fill="url(#g)"/>
      <circle cx="400" cy="200" r="110" fill="none" stroke="#27272a" stroke-width="2"/>
      <circle cx="400" cy="200" r="60" fill="none" stroke="#3f3f46" stroke-width="2"/>
      <circle cx="400" cy="200" r="6" fill="#39ff14"/>
    </svg>`
  );

export function getOfferImage(offer) {
  const text = `${offer.title || ""} ${offer.provider || ""} ${offer.category || ""}`.toLowerCase();

  if (text.includes("github")) return PHOTOS.github;
  if (text.includes("python")) return PHOTOS.python;
  if (text.includes("jetbrains") || text.includes("freecodecamp") || text.includes("cs50")) return PHOTOS.code;
  if (text.includes("azure") || text.includes("aws") || text.includes("cloud")) return PHOTOS.cloud;
  if (text.includes("figma") || text.includes("ui") || text.includes("ux")) return PHOTOS.design;
  if (text.includes("adobe") || text.includes("canva") || text.includes("creative")) return PHOTOS.creative;
  if (text.includes("ai") || text.includes("machine learning") || text.includes("data") || text.includes("perplexity")) return PHOTOS.ai;
  if (text.includes("coursera") || text.includes("khan") || text.includes("edx") || text.includes("udemy")) return PHOTOS.study;
  if (text.includes("notion") || text.includes("microsoft 365")) return PHOTOS.productivity;

  if (offer.offer_type === "developer_tool") return PHOTOS.code;
  if (offer.offer_type === "amenity") return PHOTOS.desk;
  return PHOTOS.nightStudy;
}