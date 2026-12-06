import { useId } from 'react';

export interface ChromaLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

/**
 * ChromaProof emblem: rounded indigo prism with a diagonal contrast circle and
 * emerald pass mark, paired with the Nunito wordmark.
 */
export function ChromaLogo({ size = 'sm', showWordmark = true }: ChromaLogoProps) {
  const gradientId = useId();
  const iconPx = size === 'md' ? 28 : 24;

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0 shadow-2xs rounded-[7px]"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="2"
            y1="2"
            x2="26"
            y2="26"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="26" height="26" rx="7" fill={`url(#${gradientId})`} />
        <circle cx="14" cy="14" r="7.2" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 19.09 8.91 A 7.2 7.2 0 0 0 8.91 19.09 Z" fill="#FFFFFF" />
        <circle cx="17.2" cy="17.2" r="2.1" fill="#34D399" />
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-tight text-[var(--cp-text)] ${
            size === 'md' ? 'text-base' : 'text-sm'
          }`}
        >
          ChromaProof
        </span>
      )}
    </span>
  );
}
