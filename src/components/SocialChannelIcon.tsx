import type { SocialChannel } from '../data/churchData';

interface SocialChannelIconProps {
  platform: SocialChannel['platform'];
  size?: 'sm' | 'md';
}

/**
 * Official brand-authentic SVG icons for configured Hebron Ministries social platforms.
 */
export function SocialChannelIcon({ platform, size = 'md' }: SocialChannelIconProps) {
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-7 w-7';
  const xWrapperClass =
    size === 'sm'
      ? 'flex h-4 w-4 items-center justify-center rounded bg-black text-white'
      : 'flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white';
  const xSvgClass = size === 'sm' ? 'h-2.5 w-2.5 fill-current' : 'h-4 w-4 fill-current';

  switch (platform) {
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <path
            fill="#FF0000"
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
          />
          <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path
            fill="#FFFFFF"
            d="M15.12 12.9l.44-2.88h-2.76V8.15c0-.79.39-1.56 1.63-1.56h1.26V4.14S14.54 3.94 13.45 3.94c-2.29 0-3.79 1.39-3.79 3.9v2.18H7.12v2.88h2.54v6.97a10.1 10.1 0 0 0 3.14 0V12.9h2.32z"
          />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <defs>
            <linearGradient id={`ig-grad-${size}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <rect width="22" height="22" x="1" y="1" rx="6" fill={`url(#ig-grad-${size})`} />
          <rect
            width="12"
            height="12"
            x="6"
            y="6"
            rx="3.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="2.8" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="15.8" cy="8.2" r="1" fill="#FFFFFF" />
        </svg>
      );
    case 'Spotify':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1DB954" />
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeLinecap="round"
            strokeWidth="1.9"
            d="M7 9.6c3.2-.9 7-.7 10 .8M7.8 12.6c2.6-.7 5.6-.5 8.1.7M8.5 15.5c2-.5 4.3-.3 6.2.6"
          />
        </svg>
      );
    case 'Apple Music':
      return (
        <svg viewBox="0 0 24 24" className={iconClass} aria-hidden="true">
          <defs>
            <linearGradient id={`am-grad-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FA57C1" />
              <stop offset="100%" stopColor="#FA233B" />
            </linearGradient>
          </defs>
          <rect width="22" height="22" x="1" y="1" rx="5.5" fill={`url(#am-grad-${size})`} />
          <path
            fill="#FFFFFF"
            d="M16 6.2v8.1a2.3 2.3 0 1 1-1.4-2.1V8.8l-5.2 1.1v5.6a2.3 2.3 0 1 1-1.4-2.1V8.1c0-.5.35-.95.85-1.06l6.2-1.35c.55-.12.95.3.95.51z"
          />
        </svg>
      );
    case 'X':
      return (
        <span className={xWrapperClass}>
          <svg viewBox="0 0 24 24" className={xSvgClass} aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </span>
      );
  }
}
