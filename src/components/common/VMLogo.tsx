'use client'

import React from 'react';

interface VMLogoProps {
  className?: string;
  size?: number | string;
}

/**
 * Vidya Marg Official Monogram Emblem Logo
 * Features a high-fidelity stylized V-M gateway & graduation crest emblem in radiant amber-orange gold.
 * Pure SVG vector glyph — zero plain text.
 */
export const VMLogo: React.FC<VMLogoProps> = ({ className = 'w-8 h-8', size }) => {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 relative select-none ${className}`}
      style={size ? { width: size, height: size } : undefined}
      aria-label="Vidya Marg Logo"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        <defs>
          {/* Main Gold-Amber Gradient */}
          <linearGradient id="vmGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          {/* Golden Highlight Gradient */}
          <linearGradient id="vmGradGlow" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="70%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FFFBEB" />
          </linearGradient>

          {/* Dark Contrast Metallic Gradient */}
          <linearGradient id="vmGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Subtle Outer Glow Filter */}
          <filter id="vmGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#F59E0B" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* Outer Rounded Squircle Badge Base */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="24"
          fill="url(#vmGradDark)"
          stroke="url(#vmGradPrimary)"
          strokeWidth="2.5"
          filter="url(#vmGlowFilter)"
        />

        {/* Decorative Modern Graduation Finial / Crown of Knowledge */}
        <path
          d="M 50 16 L 70 25 L 50 34 L 30 25 Z"
          fill="url(#vmGradGlow)"
          opacity="0.95"
        />
        <circle cx="50" cy="25" r="3" fill="#D97706" />

        {/* Tassel accent */}
        <path
          d="M 68 26 Q 74 32 72 40"
          stroke="url(#vmGradPrimary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="72" cy="40" r="1.5" fill="#FBBF24" />

        {/* Monogram Crest Glyph: Modern Geometric V & M Interlocking Wings */}
        {/* Left Wing ('V' stroke down to vertex) */}
        <path
          d="M 22 38 L 36 38 L 50 72 L 40 72 Z"
          fill="url(#vmGradPrimary)"
        />

        {/* Inner left ascending stroke */}
        <path
          d="M 40 72 L 50 48 L 56 62 L 50 72 Z"
          fill="url(#vmGradGlow)"
        />

        {/* Right Wing ('M' outer stroke and central ascent) */}
        <path
          d="M 50 48 L 60 72 L 67 52 L 78 38 L 66 38 L 58 54 Z"
          fill="url(#vmGradPrimary)"
        />

        {/* Rightmost pillar of 'M' */}
        <path
          d="M 66 46 L 78 38 L 78 72 L 69 72 Z"
          fill="url(#vmGradGlow)"
        />

        {/* Lower dynamic grounding pedestal / Foundation of Learning */}
        <path
          d="M 32 80 L 68 80"
          stroke="url(#vmGradPrimary)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.8"
        />
      </svg>
    </div>
  );
};
