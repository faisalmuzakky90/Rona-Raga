'use client';

import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface CarouselProps {
  pages: ReactNode[];
  label: string;
  accent?: string;
  inactiveDot?: string;
  tone?: 'light' | 'dark';
  captionColor?: string;
  pagePadding?: string;
  arrowInset?: number;
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M15 5 8 12l7 7' : 'M9 5l7 7-7 7'}
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Carousel geser (scroll-snap) yang dipakai di Home & Best Sellers.
 * - Pergantian halaman memakai animasi sliding yang halus.
 * - Bisa digeser dengan touch / trackpad.
 * - Tombol panah nonaktif di ujung halaman (feedback "tidak bisa diklik").
 */
export default function Carousel({
  pages,
  label,
  accent = '#6d3b47',
  inactiveDot = '#d1c2cb',
  tone = 'dark',
  captionColor = '#665b63',
  pagePadding = '12px 8px 24px',
  arrowInset = 10,
}: CarouselProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState(0);
  const total = pages.length;
  const isLight = tone === 'light';

  const goTo = useCallback(
    (target: number) => {
      const el = viewportRef.current;
      if (!el || total < 2) return;
      const next = Math.max(0, Math.min(total - 1, target));
      setPage(next);
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({
        left: next * el.clientWidth,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    },
    [total]
  );

  const handleScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const next = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    const clamped = Math.max(0, Math.min(total - 1, next));
    setPage(prev => (prev === clamped ? prev : clamped));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(page + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(page - 1);
    }
  };

  const arrowBase = {
    position: 'absolute' as const,
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 3,
    width: 46,
    height: 46,
    borderRadius: '50%',
    border: isLight ? '1px solid rgba(252,251,253,0.45)' : '1px solid #e5dce2',
    backgroundColor: isLight ? 'rgba(31,24,29,0.38)' : 'rgba(252,251,253,0.95)',
    color: isLight ? '#fcfbfd' : '#1f181d',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: isLight ? '0 4px 14px rgba(0,0,0,0.18)' : '0 6px 18px rgba(31,24,29,0.14)',
    backdropFilter: 'blur(6px)',
  };

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={viewportRef}
        className="rr-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        style={{
          display: 'flex',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
          borderRadius: 10,
        }}
      >
        {pages.map((content, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${label} ${index + 1} dari ${total}`}
            aria-hidden={index !== page}
            inert={index !== page ? true : undefined}
            style={{ flex: '0 0 100%', minWidth: 0, scrollSnapAlign: 'start', padding: pagePadding }}
          >
            {content}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => goTo(page - 1)}
        disabled={page === 0}
        aria-label={`Halaman sebelumnya (${label})`}
        style={{ ...arrowBase, left: arrowInset, opacity: page === 0 ? 0.3 : 1, cursor: page === 0 ? 'not-allowed' : 'pointer' }}
      >
        <Chevron direction="left" />
      </button>

      <button
        type="button"
        onClick={() => goTo(page + 1)}
        disabled={page === total - 1}
        aria-label={`Halaman berikutnya (${label})`}
        style={{
          ...arrowBase,
          right: arrowInset,
          opacity: page === total - 1 ? 0.3 : 1,
          cursor: page === total - 1 ? 'not-allowed' : 'pointer',
        }}
      >
        <Chevron direction="right" />
      </button>

      {total > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            marginTop: 10,
            flexWrap: 'wrap',
          }}
        >
          {pages.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Buka ${label} halaman ${index + 1}`}
              aria-current={page === index ? 'true' : undefined}
              style={{
                width: 26,
                height: 26,
                padding: 0,
                border: 'none',
                background: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: page === index ? 24 : 9,
                  height: 9,
                  borderRadius: 20,
                  backgroundColor: page === index ? accent : inactiveDot,
                  transition: 'width 0.25s ease, background-color 0.25s ease',
                }}
              />
            </button>
          ))}
          <span
            aria-live="polite"
            style={{
              marginLeft: 10,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: '0.03em',
              color: captionColor,
            }}
          >
            {page + 1} / {total}
          </span>
        </div>
      )}
    </div>
  );
}
