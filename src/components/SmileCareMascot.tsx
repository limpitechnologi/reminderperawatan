import React from "react";

export function ToothLineLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 12C13.5 12 9 17.5 9 25C9 33 13 38 15 47C16.5 53.5 19.5 55 22 55C25 55 26.5 44 32 44C37.5 44 39 55 42 55C44.5 55 47.5 53.5 49 47C51 38 55 33 55 25C55 17.5 50.5 12 44 12C39.5 12 36.5 14.5 32 14.5C27.5 14.5 24.5 12 20 12Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ToothMascot({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      {/* Sparkles */}
      <path d="M22 24L24 18L26 24L32 26L26 28L24 34L22 28L16 26L22 24Z" fill="#FACC15" />
      <path d="M96 30L97.5 26L99 30L103 31.5L99 33L97.5 37L96 33L92 31.5L96 30Z" fill="#38BDF8" />
      {/* Tooth body */}
      <path
        d="M38 22C25 22 18 32 18 46C18 60 25 69 29 86C31.5 96.5 36.5 100 41 100C46.5 100 49.5 81 60 81C70.5 81 73.5 100 79 100C83.5 100 88.5 96.5 91 86C95 69 102 60 102 46C102 32 95 22 82 22C73.5 22 68 26.5 60 26.5C52 26.5 46.5 22 38 22Z"
        fill="#FFFFFF"
        stroke="#1E3A8A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Cheeks */}
      <ellipse cx="38" cy="57" rx="5.5" ry="3.5" fill="#FDA4AF" opacity="0.8" />
      <ellipse cx="82" cy="57" rx="5.5" ry="3.5" fill="#FDA4AF" opacity="0.8" />
      {/* Eyes (winking) */}
      <circle cx="44" cy="48" r="4" fill="#1E3A8A" />
      <circle cx="45.2" cy="46.6" r="1.3" fill="#FFFFFF" />
      <path
        d="M71 48C72.5 44.5 78.5 44.5 80 48"
        stroke="#1E3A8A"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Smile */}
      <path
        d="M52 57C55 62 65 62 68 57"
        stroke="#1E3A8A"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RootCanalIllustration({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#FEF2F2" />
      <path
        d="M27 17C19.5 17 15 23 15 32C15 41 19 47 22 58C23.5 64 26.5 66 29.5 66C33 66 34.5 54 40 54C45.5 54 47 66 50.5 66C53.5 66 56.5 64 58 58C61 47 65 41 65 32C65 23 60.5 17 53 17C47.5 17 44.5 20 40 20C35.5 20 32.5 17 27 17Z"
        fill="#FFFFFF"
        stroke="#991B1B"
        strokeWidth="2.5"
      />
      {/* Root canals */}
      <path d="M31 32C31 40 29 52 28.5 61" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
      <path d="M49 32C49 40 51 52 51.5 61" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="40" cy="31" rx="10" ry="6" fill="#FCA5A5" />
    </svg>
  );
}

export function ToothbrushIllustration({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="18" fill="#EFF6FF" />
      <path
        d="M28 24C21.5 24 17 29.5 17 37C17 45 21 50 23.5 59C25 64 27.5 65 30 65C33 65 34.5 55 39 55C43.5 55 45 65 48 65C50.5 65 53 64 54.5 59C57 50 61 45 61 37C61 29.5 56.5 24 50 24C45.5 24 43 26.5 39 26.5C35 26.5 32.5 24 28 24Z"
        fill="#FFFFFF"
        stroke="#1E40AF"
        strokeWidth="2.5"
      />
      <circle cx="32" cy="39" r="2.2" fill="#1E40AF" />
      <circle cx="46" cy="39" r="2.2" fill="#1E40AF" />
      <path d="M35 45C37 47.5 41 47.5 43 45" stroke="#1E40AF" strokeWidth="2.2" strokeLinecap="round" />
      {/* Toothbrush */}
      <rect x="47" y="13" width="22" height="6" rx="3" fill="#0EA5E9" transform="rotate(20 47 13)" />
      <rect x="46" y="18" width="9" height="4" rx="1" fill="#BAE6FD" transform="rotate(20 46 18)" />
    </svg>
  );
}
