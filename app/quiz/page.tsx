'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StoreSidebar, StoreHeader } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';
import { LoadingOverlay, Spinner, useStoredLogin, useToast, LoadingButton } from '@/app/_components/StoreUX';

/* ============================================================
   Step 1: choose what you want to discover
   ============================================================ */
function QuizStep1({ onSelect }: { onSelect: (choice: string) => void }) {
  const isLoggedIn = useStoredLogin();

  const options = [
    { key: 'skin-type', label: 'Skin Type' },
    { key: 'shades', label: 'Shades' },
    { key: 'shades-and-skin-type', label: 'Shades & Skin Type' },
  ];

  return (
    <div
      style={{
        backgroundColor: '#e5dce2',
        borderRadius: 10,
        padding: '60px 80px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minHeight: 500,
      }}
    >
      <div
        style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: 48,
          color: '#1f181d',
          textAlign: 'center',
          marginBottom: 24,
        }}
      >
        Beauty Quiz
      </div>
      <div
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 400,
          fontSize: 24,
          color: '#1f181d',
          textAlign: 'center',
          marginBottom: 48,
        }}
      >
        What you want to discover ?
      </div>

      {!isLoggedIn && (
        <div
          style={{
            marginTop: 32,
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 16,
            color: '#6d3b47',
            textAlign: 'center',
          }}
        >
          <p>Please log in first to take the quiz.</p>
          <button
            type="button"
            onClick={() => (window.location.href = '/login')}
            style={{
              marginTop: 16,
              width: 180,
              height: 48,
              backgroundColor: '#1f181d',
              border: 'none',
              borderRadius: 6,
              color: '#fcfbfd',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Log In Now
          </button>
        </div>
      )}

      {isLoggedIn && (
        <div style={{ display: 'flex', gap: 24, flexWrap: 'nowrap' }}>
          {options.map(o => (
            <button
              key={o.key}
              type="button"
              onClick={() => onSelect(o.key)}
              className="rr-press"
              style={{
                width: 306,
                height: 69,
                flexShrink: 0,
                backgroundColor: '#6d3b47',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#fcfbfd',
                  whiteSpace: 'nowrap',
                }}
              >
                {o.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Login gate
   ============================================================ */
function QuizLoginGate() {
  return (
    <div
      className="rr-fade-up"
      style={{
        backgroundColor: '#e5dce2',
        borderRadius: 10,
        padding: '64px 80px',
        minHeight: 560,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 104,
          height: 104,
          borderRadius: '50%',
          backgroundColor: '#f3ebef',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 26,
        }}
      >
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="16" height="11" rx="2.5" stroke="#6d3b47" strokeWidth="1.8" />
          <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="#6d3b47" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="15.5" r="1.6" fill="#6d3b47" />
        </svg>
      </div>

      <div
        style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.15,
          color: '#1f181d',
          marginBottom: 16,
          maxWidth: 920,
        }}
      >
        Login first to start Beauty Quiz
      </div>

      <p
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 400,
          fontSize: 18,
          color: '#4b4146',
          lineHeight: 1.65,
          maxWidth: 680,
          margin: '0 0 20px',
        }}
      >
        To save your answers to your Beauty Profile and get truly personalized recommendations, you need to log in to your Rona Raga account first.
      </p>

      <div
        style={{
          backgroundColor: '#f3ebef',
          borderRadius: 10,
          padding: '14px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 34,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="#6d3b47" strokeWidth="1.8" />
          <path d="M12 7.5v5.5" stroke="#6d3b47" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.1" fill="#6d3b47" />
        </svg>
        <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 15, color: '#6d3b47' }}>
          Options and quiz questions are locked until you log in.
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          href="/login?redirect=%2Fquiz"
          className="rr-press"
          style={{
            minWidth: 240,
            height: 64,
            padding: '0 28px',
            backgroundColor: '#e4be44',
            border: '2px solid #f4eff3',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 24, color: '#1f181d' }}>
            Log In to Continue
          </span>
        </Link>

        <Link
          href="/signup?redirect=%2Fquiz"
          className="rr-press"
          style={{
            minWidth: 200,
            height: 64,
            padding: '0 28px',
            backgroundColor: 'transparent',
            border: '2px solid #6d3b47',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: 22, color: '#6d3b47' }}>
            Create Account
          </span>
        </Link>
      </div>

      <div style={{ marginTop: 20, fontFamily: "'Montserrat', sans-serif", fontSize: 14, color: '#6b5864' }}>
        Free, and you can continue the quiz right after logging in.
      </div>
    </div>
  );
}

function QuizAuthLoading() {
  return (
    <div
      style={{
        backgroundColor: '#e5dce2',
        borderRadius: 10,
        minHeight: 500,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      <Spinner size={40} label="Checking login status" />
      <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 500, fontSize: 15, color: '#6b5864' }}>
        Checking login status...
      </span>
    </div>
  );
}

/* ============================================================
   Komponen kecil untuk form
   ============================================================ */
function QuestionHeader({ num, title, sub }: { num: string; title: string; sub: string }) {
  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
      <div
        style={{
          width: 32,
          height: 32,
          backgroundColor: '#f3ebef',
          borderRadius: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>
          {num}
        </span>
      </div>
      <div>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 20, color: '#281e25', marginBottom: 4 }}>
          {title}
        </div>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
          {sub}
        </div>
      </div>
    </div>
  );
}

function OptionButton({
  label,
  selected,
  shape,
  fontSize,
  onClick,
}: {
  label: string;
  selected: boolean;
  shape: 'check' | 'radio';
  fontSize: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        height: 52,
        backgroundColor: 'white',
        border: `1px solid ${selected ? '#6d3b47' : '#d9ccd3'}`,
        borderRadius: 8,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 12,
        overflow: 'hidden',
        transition: 'border-color 0.2s',
      }}
    >
      <div
        style={{
          width: 19,
          height: 19,
          border: `1.25px solid ${selected ? '#6d3b47' : '#9d8994'}`,
          borderRadius: shape === 'check' ? 4 : '50%',
          backgroundColor: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {selected && (
          <div
            style={{
              width: 11,
              height: 11,
              backgroundColor: '#6d3b47',
              borderRadius: shape === 'check' ? 2 : '50%',
            }}
          />
        )}
      </div>
      <span
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 600,
          fontSize,
          color: '#281e25',
          textAlign: 'left',
        }}
      >
        {label}
      </span>
    </button>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      style={{
        marginTop: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: "'Montserrat', sans-serif",
        fontWeight: 500,
        fontSize: 13,
        color: '#a63d4b',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="9" stroke="#a63d4b" strokeWidth="1.8" />
        <path d="M12 7.5v5.5" stroke="#a63d4b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="16.5" r="1.1" fill="#a63d4b" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

/* ============================================================
   Step 2: question form (validasi + auto-scroll + pre-fill feeling)
   ============================================================ */
function QuizFormStep({
  quizType,
  onSubmit,
  onBack,
  errorMessage,
  isSubmitting,
  initialAnswers,
}: {
  quizType: string;
  onSubmit: (answers: Record<string, string[]>) => void;
  onBack: () => void;
  errorMessage?: string;
  isSubmitting: boolean;
  initialAnswers?: {
    concerns?: string[];
    sensitivity?: string;
    environment?: string;
    feeling?: string;
    tone?: string;
    undertone?: string;
  };
}) {
  const [q1, setQ1] = useState<string[]>(initialAnswers?.concerns ?? []);
  const [q2, setQ2] = useState(initialAnswers?.sensitivity ?? '');
  const [q3, setQ3] = useState(initialAnswers?.environment ?? '');
  const [q4, setQ4] = useState(initialAnswers?.feeling ?? '');
  const [tone, setTone] = useState(initialAnswers?.tone ?? '');
  const [undertone, setUndertone] = useState(initialAnswers?.undertone ?? '');

  const [errQ1, setErrQ1] = useState('');
  const [errQ2, setErrQ2] = useState('');
  const [errQ3, setErrQ3] = useState('');
  const [errQ4, setErrQ4] = useState('');
  const [errTone, setErrTone] = useState('');
  const [errUndertone, setErrUndertone] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const q1Ref = useRef<HTMLDivElement | null>(null);
  const q2Ref = useRef<HTMLDivElement | null>(null);
  const q3Ref = useRef<HTMLDivElement | null>(null);
  const q4Ref = useRef<HTMLDivElement | null>(null);
  const toneRef = useRef<HTMLDivElement | null>(null);
  const undertoneRef = useRef<HTMLDivElement | null>(null);

  const showSkin = quizType !== 'shades';
  const showShade = quizType !== 'skin-type';
  const totalQuestions = (showSkin ? 4 : 0) + (showShade ? 2 : 0);
  const shadeStart = showSkin ? 5 : 1;

  const toggleQ1 = (val: string) => {
    if (q1.includes(val)) {
      setQ1(q1.filter(v => v !== val));
      if (q1.length - 1 > 0) setErrQ1('');
    } else {
      if (q1.length >= 3) {
        setErrQ1('You can select up to 3 skin concerns.');
        return;
      }
      setQ1([...q1, val]);
      setErrQ1('');
    }
  };

  const skinConcerns = ['Acne', 'Dullness', 'Acne marks / dark spots', 'Large pores', 'Fine lines', 'Redness'];
  const skinReactions = [
    'Easily reactive (redness, stinging, breakouts)',
    'Mostly non-reactive / tolerant',
    'Only when in extreme conditions (dry air, intense sun)',
    'Not sure',
  ];
  const environments = ['Mostly in air-conditioned spaces', 'Mostly outdoors / in the sun', 'Mix of both'];
  const skinFeelings = [
    'Very oily, especially in the T-zone',
    'Tight and uncomfortable without moisturizer',
    'Generally comfortable, neither too oily nor too dry',
    'Oily in some areas, dry in others',
  ];
  const skinTones = [
    'Fair (very light)',
    'Light (light)',
    'Medium (medium/tan)',
    'Tan (tanned/brownish)',
    'Deep / Rich (dark/deeply tanned)',
  ];
  const undertones = [
    'Warm (tends toward warm/yellowish or golden tones)',
    'Neutral (balanced/somewhere between warm and cool)',
    'Cool (tends toward cool/reddish or bluish tones)',
  ];

  const skinDone = q1.length > 0 && !!q2 && !!q3 && !!q4;
  const shadeDone = !!tone && !!undertone;
  const isComplete = (!showSkin || skinDone) && (!showShade || shadeDone);

  const answeredCount =
    (showSkin ? [q1.length > 0, !!q2, !!q3, !!q4].filter(Boolean).length : 0) +
    (showShade ? [!!tone, !!undertone].filter(Boolean).length : 0);
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const divider = <div style={{ height: 1, backgroundColor: '#e8dfe3', marginBottom: 24 }} />;

  const scrollToFirstEmpty = () => {
    const targets: { el: HTMLElement | null; empty: boolean }[] = [
      { el: q1Ref.current, empty: showSkin && q1.length === 0 },
      { el: q2Ref.current, empty: showSkin && !q2 },
      { el: q3Ref.current, empty: showSkin && !q3 },
      { el: q4Ref.current, empty: showSkin && !q4 },
      { el: toneRef.current, empty: showShade && !tone },
      { el: undertoneRef.current, empty: showShade && !undertone },
    ];
    const first = targets.find(t => t.empty && t.el);
    if (first?.el) {
      first.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first.el.focus({ preventScroll: true });
    }
  };

  const validateAll = (): boolean => {
    let ok = true;

    if (showSkin) {
      if (q1.length === 0) {
        setErrQ1('Please select at least one skin concern.');
        ok = false;
      } else {
        setErrQ1('');
      }
      if (!q2) {
        setErrQ2('This question is required.');
        ok = false;
      } else {
        setErrQ2('');
      }
      if (!q3) {
        setErrQ3('This question is required.');
        ok = false;
      } else {
        setErrQ3('');
      }
      if (!q4) {
        setErrQ4('This question is required.');
        ok = false;
      } else {
        setErrQ4('');
      }
    }

    if (showShade) {
      if (!tone) {
        setErrTone('This question is required.');
        ok = false;
      } else {
        setErrTone('');
      }
      if (!undertone) {
        setErrUndertone('This question is required.');
        ok = false;
      } else {
        setErrUndertone('');
      }
    }

    return ok;
  };

  const handleSubmitClick = () => {
    setAttemptedSubmit(true);
    const ok = validateAll();
    if (!ok) {
      window.setTimeout(scrollToFirstEmpty, 0);
      return;
    }
    onSubmit({
      ...(showSkin && { concerns: q1, reaction: [q2], environment: [q3], feeling: [q4] }),
      ...(showShade && { tone: [tone], undertone: [undertone] }),
    });
  };

  return (
    <div className="rr-fade-up" style={{ backgroundColor: '#e5dce2', borderRadius: 10, maxHeight: 853, overflow: 'auto' }}>
      <div style={{ backgroundColor: '#e5dce2', borderRadius: 10, padding: '43px 80px 60px' }}>
        <div style={{ marginBottom: 24 }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'none',
              border: 'none',
              padding: 0,
              marginBottom: 16,
              cursor: 'pointer',
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: '#6d3b47',
            }}
          >
            ← Back to quiz options
          </button>

          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47', marginBottom: 8 }}>
            {showSkin ? 'Skincare Personalization' : 'Shade Personalization'}
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, color: '#281e25', marginBottom: 12 }}>
            {showSkin ? 'Get to Know Your Skin' : 'Find Your Perfect Shade'}
          </div>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 16, color: '#6b5864', marginBottom: 20 }}>
            Answer these questions to get recommendations tailored to your needs.
          </div>
          <div style={{ backgroundColor: '#f3ebef', borderRadius: 8, padding: '12px 16px', display: 'flex', gap: 40 }}>
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>
              {totalQuestions} questions · About {Math.max(1, Math.ceil(totalQuestions / 2))} minutes
            </span>
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
              Choose the answers that best describe your skin.
            </span>
          </div>
        </div>

        <div style={{ backgroundColor: '#fcfafb', borderRadius: 16, padding: '30px 32px' }}>
          {showSkin && (
            <>
              <div ref={q1Ref} tabIndex={-1} style={{ marginBottom: 32, outline: 'none' }}>
                <QuestionHeader num="01" title="Which skin concerns would you most like to address?" sub="Select up to 3 of your top skin concerns." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinConcerns.map(c => (
                    <OptionButton key={c} label={c} selected={q1.includes(c)} shape="check" fontSize={14} onClick={() => toggleQ1(c)} />
                  ))}
                </div>
                <FieldError message={errQ1} />
                {attemptedSubmit && q1.length === 0 && !errQ1 && (
                  <FieldError message="Please select at least one skin concern." />
                )}
              </div>
              {divider}

              <div ref={q2Ref} tabIndex={-1} style={{ marginBottom: 32, outline: 'none' }}>
                <QuestionHeader num="02" title="How does your skin react to new skincare products?" sub="Also consider how it reacts to extreme weather. Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinReactions.map(r => (
                    <OptionButton
                      key={r}
                      label={r}
                      selected={q2 === r}
                      shape="radio"
                      fontSize={13}
                      onClick={() => {
                        setQ2(r);
                        setErrQ2('');
                      }}
                    />
                  ))}
                </div>
                <FieldError message={errQ2} />
              </div>
              {divider}

              <div ref={q3Ref} tabIndex={-1} style={{ marginBottom: 32, outline: 'none' }}>
                <QuestionHeader num="03" title="Where do you spend most of your time during the day?" sub="This helps us understand your skin's environment. Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {environments.map(e => (
                    <OptionButton
                      key={e}
                      label={e}
                      selected={q3 === e}
                      shape="radio"
                      fontSize={13}
                      onClick={() => {
                        setQ3(e);
                        setErrQ3('');
                      }}
                    />
                  ))}
                </div>
                <FieldError message={errQ3} />
              </div>
              {divider}

              <div ref={q4Ref} tabIndex={-1} style={{ marginBottom: showShade ? 32 : 40, outline: 'none' }}>
                <QuestionHeader num="04" title="How does your skin feel by midday without any products?" sub="Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinFeelings.map(f => (
                    <OptionButton
                      key={f}
                      label={f}
                      selected={q4 === f}
                      shape="radio"
                      fontSize={13}
                      onClick={() => {
                        setQ4(f);
                        setErrQ4('');
                      }}
                    />
                  ))}
                </div>
                <FieldError message={errQ4} />
              </div>
            </>
          )}

          {showSkin && showShade && divider}

          {showShade && (
            <>
              <div ref={toneRef} tabIndex={-1} style={{ marginBottom: 32, outline: 'none' }}>
                <QuestionHeader
                  num={String(shadeStart).padStart(2, '0')}
                  title="What is your skin tone?"
                  sub="Choose one option."
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinTones.map(t => (
                    <OptionButton
                      key={t}
                      label={t}
                      selected={tone === t}
                      shape="radio"
                      fontSize={13}
                      onClick={() => {
                        setTone(t);
                        setErrTone('');
                      }}
                    />
                  ))}
                </div>
                <FieldError message={errTone} />
              </div>
              {divider}

              <div ref={undertoneRef} tabIndex={-1} style={{ marginBottom: 40, outline: 'none' }}>
                <QuestionHeader
                  num={String(shadeStart + 1).padStart(2, '0')}
                  title="What is your skin's undertone?"
                  sub="Choose one option."
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {undertones.map(u => (
                    <OptionButton
                      key={u}
                      label={u}
                      selected={undertone === u}
                      shape="radio"
                      fontSize={13}
                      onClick={() => {
                        setUndertone(u);
                        setErrUndertone('');
                      }}
                    />
                  ))}
                </div>
                <FieldError message={errUndertone} />
              </div>
            </>
          )}

          {errorMessage && (
            <div
              role="alert"
              style={{
                marginBottom: 20,
                backgroundColor: '#fbeaec',
                border: '1px solid #e7b3ba',
                borderRadius: 8,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 14,
                color: '#8a2f3c',
                lineHeight: 1.5,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="9" stroke="#a63d4b" strokeWidth="1.8" />
                <path d="M12 7.5v5.5" stroke="#a63d4b" strokeWidth="2" strokeLinecap="round" />
                <circle cx="12" cy="16.5" r="1.1" fill="#a63d4b" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {attemptedSubmit && !isComplete && (
            <div
              role="alert"
              style={{
                marginBottom: 16,
                backgroundColor: '#fbeaec',
                border: '1px solid #e7b3ba',
                borderRadius: 8,
                padding: '12px 16px',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 14,
                color: '#8a2f3c',
              }}
            >
              Please complete all required questions before continuing.
            </div>
          )}

          <div style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 13, color: '#6b5864' }}>
                Answer progress
              </span>
              <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 13, color: isComplete ? '#2f7d5b' : '#6d3b47' }}>
                {answeredCount} / {totalQuestions} answered
              </span>
            </div>
            <div style={{ height: 8, borderRadius: 99, backgroundColor: '#e8dfe3', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  borderRadius: 99,
                  backgroundColor: isComplete ? '#2f7d5b' : '#6d3b47',
                  transition: 'width 0.3s ease, background-color 0.3s ease',
                }}
              />
            </div>
          </div>

          <LoadingButton
            fullWidth
            isLoading={isSubmitting}
            onClick={handleSubmitClick}
            disabled={isSubmitting}
            loadingText="Generating recommendations..."
            style={{
              height: 56,
              backgroundColor: isComplete ? '#6d3b47' : '#c4a5ac',
              borderRadius: 8,
              fontSize: 17,
              opacity: 1,
            }}
          >
            {isComplete ? 'Get My Recommendations →' : 'Complete all questions to continue'}
          </LoadingButton>

          <div
            aria-live="polite"
            style={{
              marginTop: 10,
              textAlign: 'center',
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 13,
              color: isComplete ? '#2f7d5b' : '#8a6a76',
            }}
          >
            {isComplete
              ? 'All questions answered. Click the button above to see your recommendations.'
              : `Please answer the remaining ${totalQuestions - answeredCount} question${totalQuestions - answeredCount > 1 ? 's' : ''} to unlock your results.`}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Halaman Quiz
   ============================================================ */
const VALID_QUIZ_TYPES = ['skin-type', 'shades', 'shades-and-skin-type'];

export default function QuizPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, beautyProfile, updateBeautyProfile } = useStore();
  const { toast } = useToast();
  const storedLogin = useStoredLogin();
  const authChecked = storedLogin !== null;
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);
  const [quizType, setQuizType] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const authed = isLoggedIn || storedLogin === true;

  const overlaySteps = [
    'Analyzing your answers and skin type...',
    'Matching active ingredients to your skin needs...',
    'Preparing the best product recommendations...',
  ];

  /* Baca ?type= saat mount & saat URL berubah.
     Jika tidak ada / tidak valid → paksa ke halaman pilih kuis (intro). */
  useEffect(() => {
    if (!authChecked) return;
    const typeParam = searchParams.get('type');
    if (typeParam && VALID_QUIZ_TYPES.includes(typeParam)) {
      setQuizType(typeParam);
      setStep('form');
    } else {
      setQuizType('');
      setStep('intro');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked, searchParams]);

  useEffect(() => {
    setIsSubmitting(false);
    setSubmitStep(0);
    setErrorMessage('');
  }, []);

  useEffect(() => {
    if (!isSubmitting) return;
    const timer = window.setInterval(() => {
      setSubmitStep(current => Math.min(current + 1, overlaySteps.length - 1));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isSubmitting, overlaySteps.length]);

  const initialAnswers = useMemo(() => {
    const skin = beautyProfile.skinTypeResult;
    const shade = beautyProfile.shadeResult;
    const showSkin = quizType !== 'shades';
    const showShade = quizType !== 'skin-type';

    return {
      ...(showSkin && skin
        ? {
            concerns: skin.concerns,
            sensitivity: skin.sensitivity,
            environment: skin.environment,
            feeling: skin.feeling,
          }
        : {}),
      ...(showShade && shade
        ? {
            tone: shade.tone,
            undertone: shade.undertone,
          }
        : {}),
    };
  }, [beautyProfile, quizType]);

  const handleSelectType = (type: string) => {
    if (!authed) {
      toast({ tone: 'error', title: 'Login required', message: 'Log in to your account first to start the Beauty Quiz.' });
      return;
    }
    sessionStorage.removeItem('quizResults');
    setIsSubmitting(false);
    setQuizType(type);
    setErrorMessage('');
    setStep('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToOptions = () => {
    setStep('intro');
    setQuizType('');
    setErrorMessage('');
    router.replace('/quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (answers: Record<string, string[]>) => {
    if (!authed) {
      toast({ tone: 'error', title: 'Session expired', message: 'Please log in again to continue the quiz.' });
      return;
    }
    if (isSubmitting) return;

    setErrorMessage('');
    setSubmitStep(0);
    setIsSubmitting(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ quizType, answers }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Failed to fetch recommendations (${response.status})`);
      }

      const payload = await response.json();
      const data = payload?.data ?? payload;
      if (!data || !Array.isArray(data.recommendations)) {
        throw new Error('Invalid recommendation format');
      }

      const now = new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      if (answers.concerns) {
        const skinResult = {
          concerns: answers.concerns,
          sensitivity: answers.reaction?.[0] || 'Not sure',
          environment: answers.environment?.[0] || 'Mix of both',
          skinType: data.skinType || 'Personalized',
          feeling: answers.feeling?.[0] || 'Not specified',
          updatedAt: now,
          analysis: data.analysis,
          recommendations: data.recommendations,
          tips: data.tips,
        };
        updateBeautyProfile({
          concerns: skinResult.concerns,
          sensitivity: skinResult.sensitivity,
          environment: skinResult.environment,
          skinType: skinResult.skinType,
          hasCompletedSkinTypeQuiz: true,
          skinTypeResult: skinResult,
        });
      }

      if (answers.tone || answers.undertone) {
        const shadeResult = {
          tone: answers.tone?.[0] || 'Not specified',
          undertone: answers.undertone?.[0] || 'Not specified',
          updatedAt: now,
          analysis: data.analysis,
          recommendations: data.recommendations,
          tips: data.tips,
        };
        updateBeautyProfile({
          hasCompletedShadeQuiz: true,
          shadeResult,
        });
      }

      sessionStorage.setItem('quizResults', JSON.stringify({ ...data, quizType }));
      toast({
        tone: 'success',
        title: 'Recommendations ready!',
        message: 'We have prepared the products that best match you.',
      });
      router.push('/quiz/results');
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Error getting recommendations:', error);
      setIsSubmitting(false);
      const isTimeout = error instanceof DOMException && error.name === 'AbortError';
      const message = isTimeout
        ? 'Request timed out (more than 15s). Please try again.'
        : 'Failed to prepare recommendations. Check your internet connection or API configuration.';
      setErrorMessage(message);
      toast({ tone: 'error', title: 'Failed to load recommendations', message });
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="quiz" />

      <div style={{ marginLeft: 360, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 360,
            right: 0,
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        />

        <main
          aria-busy={isSubmitting}
          style={{
            marginTop: 151,
            padding: '57px 87px',
            flex: 1,
            minWidth: 0,
            position: 'relative',
            zIndex: 15,
          }}
        >
          {!authChecked ? (
            <QuizAuthLoading />
          ) : !authed ? (
            <QuizLoginGate />
          ) : (
            <>
              {step === 'intro' && (
                <div className="rr-fade-up">
                  <QuizStep1 onSelect={handleSelectType} />
                </div>
              )}
              {step === 'form' && (
                <QuizFormStep
                  quizType={quizType}
                  onSubmit={handleSubmit}
                  onBack={handleBackToOptions}
                  errorMessage={errorMessage}
                  isSubmitting={isSubmitting}
                  initialAnswers={initialAnswers}
                />
              )}
            </>
          )}
        </main>

        <div style={{ height: 65, backgroundColor: '#6d3b47' }} />
      </div>

      <LoadingOverlay
        open={isSubmitting}
        title="Preparing your personal recommendations"
        message="We are processing your answers with AI. This usually takes just a few seconds."
        steps={overlaySteps}
        activeStep={submitStep}
      />
    </div>
  );
}