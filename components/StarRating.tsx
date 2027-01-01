'use client';

import { useState } from 'react';

interface StarRatingProps {
  value: number;
  max?: number;
  size?: number;
  activeColor?: string;
  inactiveColor?: string;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  ariaLabel?: string;
}

export function StarRating({
  value,
  max = 5,
  size = 20,
  activeColor = '#e4be44',
  inactiveColor = '#d6cdd2',
  interactive = false,
  onChange,
  ariaLabel,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const clampedValue = Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
  const displayValue = interactive && hoverRating > 0 ? hoverRating : clampedValue;

  return (
    <div
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={ariaLabel || `Rating ${clampedValue.toFixed(1)} out of ${max}`}
      onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
      style={{ display: 'inline-flex', alignItems: 'center', gap: interactive ? 4 : 2, lineHeight: 1 }}
    >
      {Array.from({ length: max }, (_, idx) => {
        const starNumber = idx + 1;
        const fillRatio = Math.max(0, Math.min(1, displayValue - idx));
        const fillPercent = `${(fillRatio * 100).toFixed(1)}%`;

        const starContent = (
          <span
            aria-hidden="true"
            style={{
              position: 'relative',
              display: 'inline-block',
              fontSize: size,
              lineHeight: 1,
              color: inactiveColor,
              userSelect: 'none',
            }}
          >
            ★
            <span
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: fillPercent,
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                color: activeColor,
                transition: interactive ? 'color 0.12s ease' : 'width 0.2s ease',
              }}
            >
              ★
            </span>
          </span>
        );

        if (!interactive) {
          return <span key={starNumber}>{starContent}</span>;
        }

        return (
          <button
            key={starNumber}
            type="button"
            role="radio"
            aria-checked={clampedValue === starNumber}
            aria-label={`${starNumber} bintang`}
            onMouseEnter={() => setHoverRating(starNumber)}
            onFocus={() => setHoverRating(starNumber)}
            onBlur={() => setHoverRating(0)}
            onClick={() => onChange?.(starNumber)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1,
            }}
          >
            {starContent}
          </button>
        );
      })}
    </div>
  );
}
