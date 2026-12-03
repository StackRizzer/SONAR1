import React, { useId } from "react";

export default function SonarLogo({ className = "w-8 h-8" }) {
  const gradId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="SONAR logo"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#18181b" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
      </defs>

      {/* Google Studio-style matte black rounded square with curved top-right cutout */}
      <path
        d="M 20 6 L 38 6 Q 41 23 58 26 L 58 44 Q 58 58 44 58 L 20 58 Q 6 58 6 44 L 6 20 Q 6 6 20 6 Z"
        fill={`url(#${gradId})`}
        stroke="#3f3f46"
        strokeWidth="1.5"
      />

      {/* Top-right floating target ping inside cutout */}
      <circle cx="51" cy="13" r="5.2" fill="#09090b" stroke="#3f3f46" strokeWidth="1.5" />

      {/* SONAR radar origin dot */}
      <circle cx="19" cy="45" r="4.2" fill="#ffffff" />

      {/* Inner & outer SONAR radar signal arcs */}
      <path
        d="M 19 31 A 14 14 0 0 1 33 45"
        stroke="#ffffff"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M 19 20 A 25 25 0 0 1 44 45"
        stroke="#ffffff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
    </svg>
  );
}