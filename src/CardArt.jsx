import React, { useState, useEffect } from 'react';

const COLOR_MAP = {
  BLUE: { bg: '#0f2942', accent: '#38bdf8', glow: 'rgba(56,189,248,0.45)' },
  GREEN: { bg: '#0d3326', accent: '#34d399', glow: 'rgba(52,211,153,0.45)' },
  WHITE: { bg: '#1e293b', accent: '#f8fafc', glow: 'rgba(248,250,252,0.4)' },
  RED: { bg: '#3b111c', accent: '#fb7185', glow: 'rgba(251,113,133,0.45)' },
};

const EXT_CANDIDATES = ['png', 'webp', 'jpg', 'jpeg'];

function FallbackSvg({ id, art, color }) {
  const palette = COLOR_MAP[color] || COLOR_MAP.BLUE;

  if (art === 'pilot') {
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full">
        <rect width="120" height="100" fill={palette.bg} />
        <circle cx="60" cy="38" r="18" fill={palette.accent} opacity="0.9" />
        <path d="M24 96 C26 68, 94 68, 96 96 Z" fill={palette.accent} opacity="0.7" />
        <text x="60" y="92" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">
          {String(id || 'PILOT').toUpperCase()}
        </text>
      </svg>
    );
  }

  if (art === 'base') {
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full">
        <rect width="120" height="100" fill={palette.bg} />
        <polygon points="60,16 102,52 88,84 32,84 18,52" fill={palette.accent} opacity="0.35" stroke={palette.accent} strokeWidth="2.5" />
        <rect x="44" y="42" width="32" height="22" rx="3" fill="#e2e8f0" opacity="0.85" />
      </svg>
    );
  }

  if (art === 'cmd') {
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full">
        <rect width="120" height="100" fill={palette.bg} />
        <circle cx="60" cy="50" r="28" fill="none" stroke={palette.accent} strokeWidth="3" strokeDasharray="8 4" />
        <polygon points="60,24 68,46 90,50 68,54 60,76 52,54 30,50 52,46" fill={palette.accent} />
      </svg>
    );
  }

  if (art === 'monoeye') {
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full">
        <rect width="120" height="100" fill={palette.bg} />
        <ellipse cx="60" cy="50" rx="34" ry="22" fill="#1e293b" stroke={palette.accent} strokeWidth="2.5" />
        <circle cx="60" cy="50" r="9" fill="#f43f5e" />
        <circle cx="63" cy="47" r="3" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 100" className="w-full h-full">
      <rect width="120" height="100" fill={palette.bg} />
      <polygon points="60,12 86,44 74,88 46,88 34,44" fill={palette.accent} opacity="0.28" stroke={palette.accent} strokeWidth="2.5" />
      <polygon points="60,26 72,54 60,76 48,54" fill="#f8fafc" opacity="0.85" />
    </svg>
  );
}

export default function CardArt({ id, art = 'gundam', color = 'BLUE', className = '' }) {
  const [extIndex, setExtIndex] = useState(0);
  const [useFallback, setUseFallback] = useState(!id);

  useEffect(() => {
    setExtIndex(0);
    setUseFallback(!id);
  }, [id]);

  const handleError = () => {
    if (extIndex + 1 < EXT_CANDIDATES.length) {
      setExtIndex((prev) => prev + 1);
    } else {
      setUseFallback(true);
    }
  };

  if (useFallback || !id) {
    return (
      <div className={`w-full h-full ${className}`}>
        <FallbackSvg id={id} art={art} color={color} />
      </div>
    );
  }

  const ext = EXT_CANDIDATES[extIndex];
  const src = `/images/${id}.${ext}`;

  return (
    <img
      src={src}
      alt={id}
      loading="lazy"
      onError={handleError}
      className={`w-full h-full object-cover select-none ${className}`}
    />
  );
}
