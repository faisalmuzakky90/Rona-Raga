'use client';

import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

/* ============================================================
   HOOK CLIENT-ONLY
   ============================================================ */

const noopSubscribe = () => () => {};

export interface ButtonLoadingState {
  isLoading: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  loadingText?: string;
  setText?: string;
}

export function LoadingButton({
  isLoading,
  onClick,
  children,
  disabled = false,
  loadingText = 'Processing...',
  fullWidth = false,
  style,
}: {
  isLoading: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      disabled={isLoading || disabled}
      onClick={isLoading || disabled ? undefined : onClick}
      style={{
        width: fullWidth ? '100%' : 200,
        height: 48,
        backgroundColor: '#6d3b47',
        border: 'none',
        borderRadius: 6,
        color: '#fcfbfd',
        fontFamily: "'Montserrat', sans-serif",
        fontSize: 16,
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        whiteSpace: 'nowrap',
        cursor: isLoading || disabled ? 'not-allowed' : 'pointer',
        transition: 'opacity 0.2s, transform 0.2s, background-color 0.2s',
        opacity: isLoading || disabled ? 0.65 : 1,
        ...style,
      }}
    >
      {isLoading ? (
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <Spinner size={20} color="#fcfbfd" thickness={2} /> {loadingText}
        </span>
      ) : (
        children
      )}
    </button>
  );
}

/** Status login yang tersimpan di localStorage. `null` = belum dicek (server). */
export function useStoredLogin() {
  return useSyncExternalStore<boolean | null>(
    noopSubscribe,
    () => {
      try {
        return localStorage.getItem('rr_logged_in') === 'true';
      } catch {
        return false;
      }
    },
    () => null
  );
}

/** Baca ?redirect= yang aman (hanya path internal), dengan fallback. */
export function useSafeRedirect(fallback = '/profile') {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      try {
        const target = new URLSearchParams(window.location.search).get('redirect');
        if (target && target.startsWith('/') && !target.startsWith('//')) return target;
      } catch {}
      return fallback;
    },
    () => fallback
  );
}

/* ============================================================
   TOAST / NOTIFIKASI
   ============================================================ */

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface ToastOptions {
  title: string;
  message?: string;
  tone?: ToastTone;
  duration?: number;
  action?: ToastAction;
}

interface ToastItem extends ToastOptions {
  id: number;
  tone: ToastTone;
  duration: number;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx;
}

const TONE_STYLES: Record<ToastTone, { accent: string; soft: string; icon: string }> = {
  success: { accent: '#2f7d5b', soft: '#e8f4ee', icon: '#2f7d5b' },
  error: { accent: '#a63d4b', soft: '#fbeaec', icon: '#a63d4b' },
  info: { accent: '#6d3b47', soft: '#f3ebef', icon: '#6d3b47' },
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  const color = TONE_STYLES[tone].icon;
  if (tone === 'success') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
        <path d="m7.5 12.4 3 3 6-6.4" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (tone === 'error') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
        <path d="M12 7v6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="12" cy="16.6" r="1.2" fill={color} />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
      <path d="M12 11v6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="7.4" r="1.2" fill={color} />
    </svg>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts(prev => prev.filter(item => item.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      const duration = options.duration ?? 4200;
      const item: ToastItem = {
        id,
        title: options.title,
        message: options.message,
        action: options.action,
        tone: options.tone ?? 'info',
        duration,
      };

      setToasts(prev => [...prev.slice(-3), item]);

      const timer = setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);
      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="false"
        style={{
          position: 'fixed',
          right: 28,
          bottom: 28,
          zIndex: 500,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          width: 390,
          maxWidth: 'calc(100vw - 56px)',
          pointerEvents: 'none',
        }}
      >
        {toasts.map(item => {
          const tone = TONE_STYLES[item.tone];
          return (
            <div
              key={item.id}
              className="rr-toast"
              role={item.tone === 'error' ? 'alert' : 'status'}
              style={{
                pointerEvents: 'auto',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
                backgroundColor: '#fcfbfd',
                border: '1px solid #ece8e8',
                borderLeft: `6px solid ${tone.accent}`,
                borderRadius: 10,
                padding: '14px 44px 16px 16px',
                boxShadow: '0 16px 40px rgba(31,24,29,0.18)',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: tone.soft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ToastIcon tone={item.tone} />
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 700,
                    fontSize: 15,
                    color: '#1f181d',
                    lineHeight: 1.35,
                  }}
                >
                  {item.title}
                </div>
                {item.message && (
                  <div
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 400,
                      fontSize: 13,
                      color: '#665b63',
                      lineHeight: 1.45,
                      marginTop: 3,
                    }}
                  >
                    {item.message}
                  </div>
                )}
                {item.action &&
                  (item.action.href ? (
                    <Link
                      href={item.action.href}
                      onClick={() => dismiss(item.id)}
                      style={{
                        display: 'inline-block',
                        marginTop: 8,
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 700,
                        fontSize: 13,
                        color: tone.accent,
                        textDecoration: 'underline',
                      }}
                    >
                      {item.action.label}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        item.action?.onClick?.();
                        dismiss(item.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        marginTop: 8,
                        display: 'inline-block',
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 700,
                        fontSize: 13,
                        color: tone.accent,
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      {item.action.label}
                    </button>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Close notification"
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 28,
                  height: 28,
                  border: 'none',
                  borderRadius: '50%',
                  background: 'transparent',
                  color: '#8c8484',
                  fontSize: 20,
                  lineHeight: 1,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                &times;
              </button>

              <span
                className="rr-toast-progress"
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 0,
                  height: 3,
                  width: '100%',
                  backgroundColor: tone.accent,
                  animationDuration: `${item.duration}ms`,
                }}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/* ============================================================
   SPINNER
   ============================================================ */

export function Spinner({
  size = 20,
  color = '#6d3b47',
  thickness = 3,
  label,
}: {
  size?: number;
  color?: string;
  thickness?: number;
  label?: string;
}) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        border: `${thickness}px solid ${color}33`,
        borderTopColor: color,
        animation: 'rr-spin 0.7s linear infinite',
      }}
    />
  );
}

/* ============================================================
   LOADING OVERLAY
   ============================================================ */

export function LoadingOverlay({
  open,
  title,
  message,
  steps,
  activeStep = 0,
}: {
  open: boolean;
  title: string;
  message?: string;
  steps?: string[];
  activeStep?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-busy="true"
      aria-label={title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 600,
        backgroundColor: 'rgba(31,24,29,0.6)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        className="rr-fade-up"
        style={{
          width: 540,
          maxWidth: '100%',
          backgroundColor: '#fcfbfd',
          borderRadius: 18,
          padding: '44px 48px 40px',
          textAlign: 'center',
          boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            width: 78,
            height: 78,
            margin: '0 auto 22px',
            borderRadius: '50%',
            backgroundColor: '#f3ebef',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Spinner size={40} color="#6d3b47" thickness={4} label="Loading" />
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 30,
            color: '#1f181d',
            marginBottom: 10,
          }}
        >
          {title}
        </div>

        {message && (
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 400,
              fontSize: 15,
              color: '#665b63',
              lineHeight: 1.55,
              marginBottom: steps ? 22 : 0,
            }}
          >
            {message}
          </div>
        )}

        {steps && steps.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginTop: 6 }}>
            {steps.map((step, index) => {
              const isDone = index < activeStep;
              const isActive = index === activeStep;
              return (
                <div
                  key={step}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 8,
                    backgroundColor: isActive ? '#f3ebef' : 'transparent',
                    opacity: isDone || isActive ? 1 : 0.45,
                    transition: 'background-color 0.3s, opacity 0.3s',
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      flexShrink: 0,
                      backgroundColor: isDone ? '#2f7d5b' : isActive ? '#6d3b47' : '#d9ccd3',
                      color: '#fcfbfd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {isDone ? '✓' : isActive ? <Spinner size={12} color="#fcfbfd" thickness={2} /> : index + 1}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: isActive ? 600 : 400,
                      fontSize: 14,
                      color: '#1f181d',
                    }}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div
          style={{
            marginTop: 24,
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 12,
            color: '#8c8484',
          }}
        >
          Please wait a second, don&apos;t close this page.
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   NAVIGATION PROGRESS BAR
   ============================================================ */

export function NavigationProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const activeRef = useRef(false);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (delayRef.current) {
      clearTimeout(delayRef.current);
      delayRef.current = null;
    }
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
      hideRef.current = null;
    }
    if (failsafeRef.current) {
      clearTimeout(failsafeRef.current);
      failsafeRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    if (!activeRef.current) {
      setActive(false);
      setProgress(0);
      return;
    }
    activeRef.current = false;
    setProgress(100);
    hideRef.current = setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 150);
  }, [clearTimers]);

  const start = useCallback(() => {
    if (activeRef.current || delayRef.current) return;

    const conn = (navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }).connection;
    const isSlowNetwork =
      conn?.saveData ||
      conn?.effectiveType === '2g' ||
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '3g';

    const tickInterval = isSlowNetwork ? 160 : 60;
    const stepDivider = isSlowNetwork ? 7 : 3.5;
    const failsafeTimeout = isSlowNetwork ? 6000 : 2200;

    delayRef.current = setTimeout(() => {
      delayRef.current = null;
      activeRef.current = true;
      setActive(true);
      setProgress(isSlowNetwork ? 15 : 30);

      tickRef.current = setInterval(() => {
        setProgress(prev =>
          prev >= 92 ? prev : prev + Math.max(2, (95 - prev) / stepDivider)
        );
      }, tickInterval);

      failsafeRef.current = setTimeout(() => finish(), failsafeTimeout);
    }, 120);
  }, [finish]);

  useEffect(() => {
    finish();
  }, [pathname, finish]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };

    document.addEventListener('click', onClick);
    window.addEventListener('popstate', start);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', start);
    };
  }, [start]);

  useEffect(() => clearTimers, [clearTimers]);

  if (!active) return null;

  return (
    <div
      className="rr-nav-progress"
      role="progressbar"
      aria-label="Loading page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
    >
      <div style={{ width: `${progress}%`, height: '100%', transition: 'width 0.14s ease-out' }} />
    </div>
  );
}

/* ============================================================
   PAGE LOADER
   ============================================================ */

export function PageLoader({ label = 'Preparing page...' }: { label?: string }) {
  return (
    <div
      style={{
        minHeight: 'calc(100vh / var(--scale, 1))',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fcfbfd',
        padding: 40,
      }}
    >
      <div className="rr-fade-up" style={{ textAlign: 'center', width: 460, maxWidth: '100%' }}>
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 54,
            color: '#1f181d',
            letterSpacing: '-2px',
            lineHeight: 1,
          }}
        >
          Rona Raga
        </div>
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 400,
            fontSize: 15,
            color: '#665b63',
            marginTop: 8,
            marginBottom: 30,
          }}
        >
          Your Beauty, Your Way
        </div>

        <div style={{ height: 4, borderRadius: 4, backgroundColor: '#e5dce2', overflow: 'hidden' }}>
          <div className="rr-loading-bar" style={{ height: '100%', width: '40%', borderRadius: 4, backgroundColor: '#6d3b47' }} />
        </div>

        <div
          style={{
            marginTop: 18,
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: '0.04em',
            color: '#8c8484',
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}