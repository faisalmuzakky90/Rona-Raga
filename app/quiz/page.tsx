'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StoreSidebar, StoreHeader } from '@/components/StoreShell';
import { useStore } from '@/context/StoreContext';

// Sidebar navigation component (same as home)
function Sidebar({ activePage = 'quiz' }: { activePage?: string }) {
  return (
    <aside
      style={{
        width: 360,
        minHeight: '100vh',
        backgroundColor: '#f4eff3',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        padding: '53px 0 0 0',
      }}
    >
      {/* Logo */}
      <div style={{ paddingLeft: 76 }}>
        <span
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 48,
            color: '#1f181d',
            letterSpacing: '-2.88px',
          }}
        >
          Rona Raga
        </span>
      </div>

      {/* Navigation */}
      <nav style={{ marginTop: 100, paddingLeft: 64 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-home.svg" alt="Home" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Home</span>
        </Link>
        <Link href="/categories" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-categories.svg" alt="Categories" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Categories</span>
        </Link>
        <Link href="/brands" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-brands.svg" alt="Brands" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Brands</span>
        </Link>

        {/* Active: Beauty Quiz with highlight box */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              left: -38,
              top: -12,
              width: 308,
              height: 75,
              backgroundColor: '#e5dce2',
              borderRadius: 10,
            }}
          />
          <Link href="/quiz" style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28, textDecoration: 'none', position: 'relative', zIndex: 1 }}>
            <Image src="/images/icon-quiz.svg" alt="Beauty Quiz" width={50} height={50} />
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 24, color: '#665b63' }}>Beauty Quiz</span>
          </Link>
        </div>

        <Link href="/bestsellers" style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 28, textDecoration: 'none' }}>
          <Image src="/images/icon-bestseller.svg" alt="Best Sellers" width={50} height={50} />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 24, color: '#1f181d' }}>Best Sellers</span>
        </Link>
      </nav>
    </aside>
  );
}

// Header/Topbar
function TopBar() {
  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 360,
        right: 0,
        height: 151,
        backgroundColor: '#fcfbfd',
        boxShadow: '0px 4px 4px rgba(0,0,0,0.25)',
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        padding: '0 60px',
        gap: 20,
      }}
    >
      <div style={{ position: 'relative', width: 56, height: 46, flexShrink: 0 }}>
        <Image src="/images/search-icon.png" alt="Search" fill style={{ objectFit: 'contain', opacity: 0.6 }} />
      </div>
      <div
        style={{
          flex: 1,
          height: 62,
          backgroundColor: '#e5dce2',
          border: '2px solid #f4eff3',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: 16,
        }}
      >
        <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 32, color: 'rgba(102,91,99,0.6)' }}>
          Search Your Desire Products
        </span>
      </div>
      <div style={{ position: 'relative', width: 57, height: 57 }}>
        <Image src="/images/icon-person.svg" alt="Profile" fill style={{ objectFit: 'contain' }} />
      </div>
      <Link href="/cart" style={{ position: 'relative', width: 57, height: 63, display: 'block' }}>
        <Image src="/images/shopping-bag.png" alt="Cart" fill style={{ objectFit: 'contain' }} />
      </Link>
    </header>
  );
}

// Quiz Step 1: Choose what you want to discover
function QuizStep1({ onSelect }: { onSelect: (choice: string) => void }) {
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

      <div style={{ display: 'flex', gap: 24 }}>
        <button
          onClick={() => onSelect('skin-type')}
          style={{
            width: 306,
            height: 69,
            backgroundColor: '#6d3b47',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 24, color: '#fcfbfd' }}>
            Skin Type
          </span>
        </button>

        <button
          onClick={() => onSelect('shades')}
          style={{
            width: 306,
            height: 69,
            backgroundColor: '#6d3b47',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 24, color: '#fcfbfd' }}>
            Shades
          </span>
        </button>

        <button
          onClick={() => onSelect('shades-and-skin-type')}
          style={{
            width: 306,
            height: 69,
            backgroundColor: '#6d3b47',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 24, color: '#fcfbfd' }}>
            Shades & Skin Type
          </span>
        </button>
      </div>
    </div>
  );
}

// Quiz Step 2: Detailed skincare form
function QuizFormStep({ onSubmit }: { onSubmit: (answers: Record<string, string[]>) => void }) {
  const [q1, setQ1] = useState<string[]>([]);
  const [q2, setQ2] = useState('');
  const [q3, setQ3] = useState('');
  const [q4, setQ4] = useState('');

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
  const environments = [
    'Mostly in air-conditioned spaces',
    'Mostly outdoors / in the sun',
    'Mix of both',
  ];
  const skinFeelings = [
    'Very oily, especially in the T-zone',
    'Tight and uncomfortable without moisturizer',
    'Generally comfortable, neither too oily nor too dry',
    'Oily in some areas, dry in others',
  ];

  return (
    <div
      style={{
        backgroundColor: '#e5dce2',
        borderRadius: 10,
        height: 853,
        overflow: 'auto',
      }}
    >
      <div
        style={{
          backgroundColor: '#e5dce2',
          borderRadius: 10,
          padding: '43px 80px 60px',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: '#6d3b47',
              marginBottom: 8,
            }}
          >
            Skincare Personalization
          </div>
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 40,
              color: '#281e25',
              marginBottom: 12,
            }}
          >
            Get to Know Your Skin
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 400,
              fontSize: 16,
              color: '#6b5864',
              marginBottom: 20,
            }}
          >
            Answer these questions to get skincare recommendations tailored to your needs.
          </div>
          {/* Info bar */}
          <div
            style={{
              backgroundColor: '#f3ebef',
              borderRadius: 8,
              padding: '12px 16px',
              display: 'flex',
              gap: 40,
            }}
          >
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>
              4 questions · About 2 minutes
            </span>
            <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
              Choose the answers that best describe your skin.
            </span>
          </div>
        </div>

        {/* Form container */}
        <div
          style={{
            backgroundColor: '#fcfafb',
            borderRadius: 16,
            padding: '30px 32px',
          }}
        >
          {/* Question 1 */}
          <div style={{ marginBottom: 32 }}>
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
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>01</span>
              </div>
              <div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 20, color: '#281e25', marginBottom: 4 }}>
                  Which skin concerns would you most like to address?
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
                  Select up to 3 of your top skin concerns.
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
              {skinConcerns.map(concern => (
                <button
                  key={concern}
                  onClick={() => toggleQ1(concern)}
                  style={{
                    height: 52,
                    backgroundColor: 'white',
                    border: `1px solid ${q1.includes(concern) ? '#6d3b47' : '#d9ccd3'}`,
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
                  {/* Checkbox */}
                  <div
                    style={{
                      width: 19,
                      height: 19,
                      border: `1.25px solid ${q1.includes(concern) ? '#6d3b47' : '#9d8994'}`,
                      borderRadius: 4,
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {q1.includes(concern) && (
                      <div style={{ width: 11, height: 11, backgroundColor: '#6d3b47', borderRadius: 2 }} />
                    )}
                  </div>
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#281e25' }}>
                    {concern}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: '#e8dfe3', marginBottom: 24 }} />

          {/* Question 2 */}
          <div style={{ marginBottom: 32 }}>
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
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>02</span>
              </div>
              <div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 20, color: '#281e25', marginBottom: 4 }}>
                  How does your skin react to new skincare products?
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
                  Also consider how it reacts to extreme weather. Choose one option.
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
              {skinReactions.map(reaction => (
                <button
                  key={reaction}
                  onClick={() => setQ2(reaction)}
                  style={{
                    height: 52,
                    backgroundColor: 'white',
                    border: `1px solid ${q2 === reaction ? '#6d3b47' : '#d9ccd3'}`,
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
                  {/* Radio */}
                  <div
                    style={{
                      width: 19,
                      height: 19,
                      border: `1.25px solid ${q2 === reaction ? '#6d3b47' : '#9d8994'}`,
                      borderRadius: '50%',
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {q2 === reaction && (
                      <div style={{ width: 11, height: 11, backgroundColor: '#6d3b47', borderRadius: '50%' }} />
                    )}
                  </div>
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 13, color: '#281e25', textAlign: 'left' }}>
                    {reaction}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: '#e8dfe3', marginBottom: 24 }} />

          {/* Question 3 */}
          <div style={{ marginBottom: 32 }}>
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
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>03</span>
              </div>
              <div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 20, color: '#281e25', marginBottom: 4 }}>
                  Where do you spend most of your time during the day?
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
                  This helps us understand your skin&apos;s environment. Choose one option.
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
              {environments.map(env => (
                <button
                  key={env}
                  onClick={() => setQ3(env)}
                  style={{
                    height: 52,
                    backgroundColor: 'white',
                    border: `1px solid ${q3 === env ? '#6d3b47' : '#d9ccd3'}`,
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
                      border: `1.25px solid ${q3 === env ? '#6d3b47' : '#9d8994'}`,
                      borderRadius: '50%',
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {q3 === env && (
                      <div style={{ width: 11, height: 11, backgroundColor: '#6d3b47', borderRadius: '50%' }} />
                    )}
                  </div>
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 13, color: '#281e25' }}>
                    {env}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, backgroundColor: '#e8dfe3', marginBottom: 24 }} />

          {/* Question 4 */}
          <div style={{ marginBottom: 40 }}>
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
                <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 14, color: '#6d3b47' }}>04</span>
              </div>
              <div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 20, color: '#281e25', marginBottom: 4 }}>
                  How does your skin feel by midday without any products?
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 400, fontSize: 14, color: '#6b5864' }}>
                  Choose one option.
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16 }}>
              {skinFeelings.map(feeling => (
                <button
                  key={feeling}
                  onClick={() => setQ4(feeling)}
                  style={{
                    height: 52,
                    backgroundColor: 'white',
                    border: `1px solid ${q4 === feeling ? '#6d3b47' : '#d9ccd3'}`,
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
                      border: `1.25px solid ${q4 === feeling ? '#6d3b47' : '#9d8994'}`,
                      borderRadius: '50%',
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {q4 === feeling && (
                      <div style={{ width: 11, height: 11, backgroundColor: '#6d3b47', borderRadius: '50%' }} />
                    )}
                  </div>
                  <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 13, color: '#281e25', textAlign: 'left' }}>
                    {feeling}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit button */}
          <button
            onClick={() => onSubmit({ concerns: q1, reaction: [q2], environment: [q3], feeling: [q4] })}
            disabled={q1.length === 0 || !q2 || !q3 || !q4}
            style={{
              width: '100%',
              height: 56,
              backgroundColor: q1.length > 0 && q2 && q3 && q4 ? '#6d3b47' : '#c4a5ac',
              border: 'none',
              borderRadius: 8,
              cursor: q1.length > 0 && q2 && q3 && q4 ? 'pointer' : 'not-allowed',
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
    // Call the AI recommendations API
    try {
      const response = await fetch('/api/quiz/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizType, answers }),
      });
      const data = await response.json();
      updateBeautyProfile({
        concerns: answers.concerns || [],
        sensitivity: answers.reaction?.[0] || 'Not usually sensitive',
        environment: answers.environment?.[0] || 'Mostly air-conditioned spaces',
        skinType: data.skinType || 'Personalized',
      });
      // Store results and navigate to results page
      sessionStorage.setItem('quizResults', JSON.stringify(data));
      router.push('/quiz/results');
    } catch (error) {
      console.error('Error getting recommendations:', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      {/* Sidebar */}
      <StoreSidebar activePage="quiz" />

      {/* Main content */}
      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <StoreHeader />

        {/* Overlay for quiz background */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 364,
            right: 0,
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        />

        {/* Content area */}
        <main
          style={{
            marginTop: 151,
            padding: '57px 87px',
            flex: 1,
            position: 'relative',
            zIndex: 15,
          }}
        >
          {step === 'intro' && <QuizStep1 onSelect={handleSelectType} />}
          {step === 'form' && <QuizFormStep onSubmit={handleSubmit} />}
        </main>

        {/* Bottom bar */}
        <div style={{ height: 65, backgroundColor: '#6d3b47' }} />
      </div>
    </div>
  );
}
