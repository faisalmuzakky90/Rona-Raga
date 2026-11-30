'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

/* ============================================================
   Langkah 1: pilih apa yang ingin diketahui
   3 tombol selalu sejajar satu baris (seperti gambar 4)
   ============================================================ */
function QuizStep1({ onSelect }: { onSelect: (choice: string) => void }) {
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

      <div style={{ display: 'flex', gap: 24, flexWrap: 'nowrap' }}>
        {options.map(o => (
          <button
            key={o.key}
            onClick={() => onSelect(o.key)}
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
    </div>
  );
}

/* ============================================================
   Komponen kecil untuk form (supaya kode tidak berulang)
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

/* ============================================================
   Langkah 2: form pertanyaan
   - skin-type            -> pertanyaan kulit (4)
   - shades               -> pertanyaan shade (2)
   - shades-and-skin-type -> semuanya (6)
   ============================================================ */
function QuizFormStep({
  quizType,
  onSubmit,
}: {
  quizType: string;
  onSubmit: (answers: Record<string, string[]>) => void;
}) {
  // Pertanyaan skin type
  const [q1, setQ1] = useState<string[]>([]);
  const [q2, setQ2] = useState('');
  const [q3, setQ3] = useState('');
  const [q4, setQ4] = useState('');
  // Pertanyaan shades
  const [tone, setTone] = useState('');
  const [undertone, setUndertone] = useState('');

  const showSkin = quizType !== 'shades';
  const showShade = quizType !== 'skin-type';
  const totalQuestions = (showSkin ? 4 : 0) + (showShade ? 2 : 0);
  const shadeStart = showSkin ? 5 : 1; // nomor awal pertanyaan shade

  const toggleQ1 = (val: string) => {
    if (q1.includes(val)) {
      setQ1(q1.filter(v => v !== val));
    } else if (q1.length < 3) {
      setQ1([...q1, val]);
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

  const divider = <div style={{ height: 1, backgroundColor: '#e8dfe3', marginBottom: 24 }} />;

  return (
    <div style={{ backgroundColor: '#e5dce2', borderRadius: 10, maxHeight: 853, overflow: 'auto' }}>
      <div style={{ backgroundColor: '#e5dce2', borderRadius: 10, padding: '43px 80px 60px' }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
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

        {/* Form container */}
        <div style={{ backgroundColor: '#fcfafb', borderRadius: 16, padding: '30px 32px' }}>
          {/* ===== Pertanyaan skin type ===== */}
          {showSkin && (
            <>
              {/* Q1 */}
              <div style={{ marginBottom: 32 }}>
                <QuestionHeader num="01" title="Which skin concerns would you most like to address?" sub="Select up to 3 of your top skin concerns." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinConcerns.map(c => (
                    <OptionButton key={c} label={c} selected={q1.includes(c)} shape="check" fontSize={14} onClick={() => toggleQ1(c)} />
                  ))}
                </div>
              </div>
              {divider}

              {/* Q2 */}
              <div style={{ marginBottom: 32 }}>
                <QuestionHeader num="02" title="How does your skin react to new skincare products?" sub="Also consider how it reacts to extreme weather. Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinReactions.map(r => (
                    <OptionButton key={r} label={r} selected={q2 === r} shape="radio" fontSize={13} onClick={() => setQ2(r)} />
                  ))}
                </div>
              </div>
              {divider}

              {/* Q3 */}
              <div style={{ marginBottom: 32 }}>
                <QuestionHeader num="03" title="Where do you spend most of your time during the day?" sub="This helps us understand your skin's environment. Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {environments.map(e => (
                    <OptionButton key={e} label={e} selected={q3 === e} shape="radio" fontSize={13} onClick={() => setQ3(e)} />
                  ))}
                </div>
              </div>
              {divider}

              {/* Q4 */}
              <div style={{ marginBottom: showShade ? 32 : 40 }}>
                <QuestionHeader num="04" title="How does your skin feel by midday without any products?" sub="Choose one option." />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinFeelings.map(f => (
                    <OptionButton key={f} label={f} selected={q4 === f} shape="radio" fontSize={13} onClick={() => setQ4(f)} />
                  ))}
                </div>
              </div>
            </>
          )}

          {showSkin && showShade && divider}

          {/* ===== Pertanyaan shades ===== */}
          {showShade && (
            <>
              {/* Skin tone */}
              <div style={{ marginBottom: 32 }}>
                <QuestionHeader
                  num={String(shadeStart).padStart(2, '0')}
                  title="What is your skin tone?"
                  sub="Choose one option."
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {skinTones.map(t => (
                    <OptionButton key={t} label={t} selected={tone === t} shape="radio" fontSize={13} onClick={() => setTone(t)} />
                  ))}
                </div>
              </div>
              {divider}

              {/* Undertone */}
              <div style={{ marginBottom: 40 }}>
                <QuestionHeader
                  num={String(shadeStart + 1).padStart(2, '0')}
                  title="What is your skin's undertone?"
                  sub="Choose one option."
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
                  {undertones.map(u => (
                    <OptionButton key={u} label={u} selected={undertone === u} shape="radio" fontSize={13} onClick={() => setUndertone(u)} />
                  ))}
                </div>
              </div>
            </>
          )}

          <button
            onClick={() =>
              onSubmit({
                ...(showSkin && { concerns: q1, reaction: [q2], environment: [q3], feeling: [q4] }),
                ...(showShade && { tone: [tone], undertone: [undertone] }),
              })
            }
            disabled={!isComplete}
            style={{
              width: '100%',
              height: 56,
              backgroundColor: isComplete ? '#6d3b47' : '#c4a5ac',
              border: 'none',
              borderRadius: 8,
              cursor: isComplete ? 'pointer' : 'not-allowed',
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 18,
              color: '#fcfbfd',
              transition: 'background-color 0.2s',
            }}
          >
            Get My Recommendations →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Halaman Quiz
   ============================================================ */
export default function QuizPage() {
  const router = useRouter();
  const { updateBeautyProfile } = useStore();
  const [step, setStep] = useState<'intro' | 'form'>('intro');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizType, setQuizType] = useState('');

  const handleSelectType = (type: string) => {
    setQuizType(type);
    setStep('form');
  };

  const handleSubmit = async (answers: Record<string, string[]>) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/quiz/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizType, answers }),
      });
      const data = await response.json();
      // Hanya perbarui beauty profile kalau user menjawab pertanyaan kulit
      // (mode "Shades" tidak punya jawaban concerns, jadi profil lama dibiarkan)
      if (answers.concerns) {
        updateBeautyProfile({
          concerns: answers.concerns,
          sensitivity: answers.reaction?.[0] || 'Not usually sensitive',
          environment: answers.environment?.[0] || 'Mostly air-conditioned spaces',
          skinType: data.skinType || 'Personalized',
        });
      }
      sessionStorage.setItem('quizResults', JSON.stringify(data));
      router.push('/quiz/results');
    } catch (error) {
      console.error('Error getting recommendations:', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="quiz" />

      <div style={{ marginLeft: 360, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        {/* Overlay abu-abu latar kuis (seperti gambar 4) */}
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
          style={{
            marginTop: 151,
            padding: '57px 87px',
            flex: 1,
            minWidth: 0,
            position: 'relative',
            zIndex: 15,
          }}
        >
          {step === 'intro' && <QuizStep1 onSelect={handleSelectType} />}
          {step === 'form' && <QuizFormStep quizType={quizType} onSubmit={handleSubmit} />}
        </main>

        <div style={{ height: 65, backgroundColor: '#6d3b47' }} />
      </div>
    </div>
  );
}