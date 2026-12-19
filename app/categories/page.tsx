'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { StoreSidebar, StoreHeader, StoreFooter } from '@/components/StoreShell';

const MAKEUP_CATEGORIES = {
  Face: [
    'BB & CC Cream',
    'Blush',
    'Bronzer',
    'Cake Foundation',
    'Concealer',
    'Contour',
    'Cushion',
    'Face Pallete',
    'Face Primer',
    'Foundation',
    'Highlighter',
    'Loose Powder',
    'Setting Spray',
    'Tinted Moisturizer',
  ],
  Eyes: [
    'Contact Lense',
    'Eye Tape',
    'Eyebrows',
    'Eyeliner',
    'Eyeshadows',
    'False Eyelashes',
    'Mascara',
  ],
  Lips: [
    'Lip Crayon',
    'Lip Cream',
    'Lip Gloss',
    'Lip Liner',
    'Lip Primer',
    'Lip Stain',
    'Lip Tint',
    'Lipstick',
  ],
};

const SKINCARE_CATEGORIES = {
  Cleanser: ['Facial Wash', 'Micellar Water', 'Cleansing Oil', 'Cleansing Balm', 'Exfoliator'],
  Treatment: ['Face Serum', 'Essence', 'Ampoule', 'Acne Spot Treatment', 'Eye Cream', 'Sheet Mask'],
  Moisturizer: ['Day Cream', 'Night Cream', 'Gel Moisturizer', 'Sunscreen', 'Face Mist'],
};

export default function CategoriesPage() {
  const [selectedTab, setSelectedTab] = useState<'makeup' | 'skincare'>('makeup');
  const activeCols = selectedTab === 'makeup' ? MAKEUP_CATEGORIES : SKINCARE_CATEGORIES;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fcfbfd' }}>
      <StoreSidebar activePage="categories" />

      <div style={{ marginLeft: 360, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <StoreHeader />

        <main style={{ marginTop: 151, padding: '36px 60px 60px 60px', flex: 1 }}>
          {/* Breadcrumb */}
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: 18,
              color: 'rgba(102, 91, 99, 0.7)',
              marginBottom: 24,
            }}
          >
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              Home
            </Link>{' '}
            / Categories
          </div>

          {/* Product Category title */}
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 32,
              color: '#1f181d',
              margin: '0 0 20px 0',
            }}
          >
            Product Category
          </h1>

          {/* Category Cards */}
          <div style={{ display: 'flex', gap: 24, marginBottom: 44, flexWrap: 'wrap' }}>
            <button
              onClick={() => setSelectedTab('makeup')}
              style={{
                width: 419,
                height: 179,
                backgroundColor: '#e5dce2',
                borderRadius: 10,
                border: selectedTab === 'makeup' ? '2px solid #6d3b47' : '2px solid transparent',
                boxShadow: selectedTab === 'makeup' ? '0 4px 12px rgba(109, 59, 71, 0.18)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '0 30px',
                cursor: 'pointer',
              }}
            >
              <div style={{ position: 'relative', width: 140, height: 140, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <Image src="/images/category-makeup.png" alt="Make Up" fill style={{ objectFit: 'cover' }} />
              </div>
              <span
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 40,
                  color: '#1f181d',
                }}
              >
                Make Up
              </span>
            </button>

            <button
              onClick={() => setSelectedTab('skincare')}
              style={{
                width: 419,
                height: 179,
                backgroundColor: '#e5dce2',
                borderRadius: 10,
                border: selectedTab === 'skincare' ? '2px solid #6d3b47' : '2px solid transparent',
                boxShadow: selectedTab === 'skincare' ? '0 4px 12px rgba(109, 59, 71, 0.18)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '0 30px',
                cursor: 'pointer',
              }}
            >
              <div style={{ position: 'relative', width: 140, height: 140, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <Image src="/images/category-skincare-new.png" alt="Skin Care" fill style={{ objectFit: 'cover' }} />
              </div>
              <span
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 40,
                  color: '#1f181d',
                }}
              >
                Skin Care
              </span>
            </button>

            <div
              style={{
                width: 300,
                height: 179,
                backgroundColor: '#e5dce2',
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 40,
                  color: 'rgba(31,24,29,0.6)',
                  textAlign: 'center',
                }}
              >
                Coming
                <br />
                Soon
              </span>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: '#e5dce2', marginBottom: 36 }} />

          {/* Active Category Section */}
          <h2
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 32,
              color: '#1f181d',
              margin: '0 0 28px 0',
              textTransform: 'uppercase',
            }}
          >
            {selectedTab === 'makeup' ? 'MAKE UP' : 'SKIN CARE'}
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 48,
              maxWidth: 1080,
              marginBottom: 40,
            }}
          >
            {Object.entries(activeCols).map(([group, items]) => (
              <div key={group}>
                <h3
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 600,
                    fontSize: 28,
                    color: '#1f181d',
                    margin: '0 0 20px 0',
                  }}
                >
                  {group}
                </h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {items.map(item => (
                    <li key={item}>
                      <Link
                        href={`/categories/${selectedTab}?sub=${encodeURIComponent(item)}&source=category`}
                        replace={false}
                        style={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontWeight: 400,
                          fontSize: 22,
                          color: '#665b63',
                          textDecoration: 'none',
                        }}
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Link
            href={`/categories/${selectedTab}`}
            replace={false}
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 600,
              fontSize: 28,
              color: '#6d3b47',
              textDecoration: 'none',
            }}
          >
            {selectedTab === 'makeup' ? 'See All Make Up' : 'See All Skin Care'}
          </Link>
        </main>

        <StoreFooter />
      </div>
    </div>
  );
}