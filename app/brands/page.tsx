'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';

const BRANDS_BY_LETTER: Record<string, string[]> = {
  A: ['Anessa', 'Avoskin', 'Azarine'],
  B: ['Base', 'Beauty of Joseon', 'Bio Beauty Lab', 'BLP Beauty'],
  C: ['Cetaphil', 'COSRX'],
  D: ['Dear Me Beauty'],
  E: ['ElsheSkin', 'Emina', 'Erha', 'ESQA'],
  F: ['Facetology'],
  G: ['Garnier'],
  H: ['Hanasui'],
  I: ['Implora', 'Innisfree'],
  K: ["Kiehl's"],
  L: ['La Roche-Posay', 'Lacoco', 'Laneige'],
  M: ['Madame Gie', 'Make Over', 'MS Glow'],
  N: ['Nivea', 'Npure', 'Azarine'],
  P: ['Pixy', "Pond's"],
  R: ['Rollover Reaction'],
  S: [
    'Scarlett',
    'Secondate',
    'Senka',
    'Sensatia Botanicals',
    'SK-II',
    'Skin Aqua',
    'Skin Game',
    'Skin1004',
    'Skintific',
    'Somethinc',
    'Studio Tropik',
    'Sulwhasoo',
  ],
  T: ['The Body Shop', 'The Originote', 'True to Skin'],
  W: ['Wardah', 'Whitelab'],
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');
const LEFT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L', 'M'];
const RIGHT_LETTERS = ['N', 'P', 'R', 'S', 'T', 'W'];

export default function BrandsPage() {
  const [brandSearch, setBrandSearch] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [brandsMap, setBrandsMap] = useState<Record<string, string[]>>(BRANDS_BY_LETTER);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/brands', { credentials: 'same-origin' });
        const json = await res.json();
        if (active && res.ok && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          const grouped: Record<string, string[]> = {};
          for (const b of json.data) {
            const name = String(b?.name ?? '').trim();
            if (!name) continue;
            const first = name[0].toUpperCase();
            const key = /[A-Z]/.test(first) ? first : '#';
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(name);
          }
          if (Object.keys(grouped).length > 0) {
            setBrandsMap(grouped);
          }
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  const { leftLetters, rightLetters } = useMemo(() => {
    const keys = Object.keys(brandsMap).sort((a, b) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      return a.localeCompare(b);
    });
    const mid = Math.ceil(keys.length / 2);
    return {
      leftLetters: keys.slice(0, mid),
      rightLetters: keys.slice(mid),
    };
  }, [brandsMap]);

  const filterBrands = (letter: string) => {
    const list = brandsMap[letter] || [];
    if (!brandSearch.trim()) return list;
    return list.filter(b => b.toLowerCase().includes(brandSearch.toLowerCase()));
  };

  const renderColumn = (letters: string[]) =>
    letters
      .filter(l => !selectedLetter || selectedLetter === l)
      .map(letter => {
        const list = filterBrands(letter);
        if (list.length === 0) return null;
        return (
          <div key={letter} id={`brand-${letter}`} style={{ marginBottom: 36 }}>
            <h2
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                fontSize: 28,
                color: '#1f181d',
                margin: '0 0 18px 0',
              }}
            >
              {letter}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {list.map((brand, idx) => (
                <Link
                  key={`${brand}-${idx}`}
                  href={`/catalogue?q=${encodeURIComponent(brand)}&source=brand`}
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 400,
                    fontSize: 22,
                    color: '#1f181d',
                    textDecoration: 'none',
                  }}
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        );
      });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="brands" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 80px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 18,
              color: 'rgba(102, 91, 99, 0.6)',
              marginBottom: 24,
            }}
          >
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              Home
            </Link>{' '}
            / Brands
          </div>

          {/* Title */}
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 32,
              color: '#1f181d',
              margin: '0 0 18px 0',
            }}
          >
            Brands
          </h1>

          {/* Search Brands */}
          <div
            style={{
              maxWidth: 960,
              height: 62,
              backgroundColor: '#fcfbfd',
              border: '2px solid #e5dce2',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              gap: 14,
              marginBottom: 24,
            }}
          >
            <div style={{ position: 'relative', width: 32, height: 32, flexShrink: 0 }}>
              <Image src="/images/search-icon.png" alt="Search" fill style={{ objectFit: 'contain', opacity: 0.6 }} />
            </div>
            <input
              type="text"
              value={brandSearch}
              onChange={e => setBrandSearch(e.target.value)}
              placeholder="Search Brands"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 24,
                color: '#1f181d',
              }}
            />
          </div>

          {/* Alphabet Index Bar */}
          <div
            style={{
              display: 'flex',
              gap: 18,
              flexWrap: 'wrap',
              paddingBottom: 18,
              borderBottom: '1px solid #d9ccd3',
              marginBottom: 40,
            }}
          >
            {ALPHABET.map(char => {
              const hasBrands = Boolean(BRANDS_BY_LETTER[char]);
              const isSelected = selectedLetter === char;
              return (
                <button
                  key={char}
                  disabled={!hasBrands}
                  onClick={() => setSelectedLetter(isSelected ? null : char)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: hasBrands ? 'pointer' : 'default',
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: 28,
                    color: !hasBrands ? '#c4bbc0' : isSelected ? '#6d3b47' : '#1f181d',
                    textDecoration: isSelected ? 'underline' : 'none',
                    padding: 0,
                  }}
                >
                  {char}
                </button>
              );
            })}
          </div>

          {/* 2-Column Directory */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 80,
              maxWidth: 1000,
            }}
          >
            <div>{renderColumn(leftLetters)}</div>
            <div>{renderColumn(rightLetters)}</div>
          </div>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}
