'use client';

import { useLayoutEffect } from 'react';

/** Lebar desain acuan (tampilan seperti gambar 2 dan 4) */
const DESIGN_WIDTH = 1920;
const MIN_SCALE = 0.3; // batas bawah supaya di HP tidak terlalu kecil
const MAX_SCALE = 3;   // batas atas saat zoom out jauh

/**
 * Menskalakan seluruh halaman supaya lebar "virtual" selalu 1920px.
 * Hasilnya: tampilan sama persis di zoom in / zoom out / ukuran layar berbeda.
 * Dipasang sekali saja di app/layout.tsx.
 */
export default function ScaleRoot() {
  useLayoutEffect(() => {
    const root = document.documentElement;

    const apply = () => {
      const width = document.documentElement.clientWidth || window.innerWidth;
      const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, width / DESIGN_WIDTH));
      root.style.setProperty('--scale', String(scale));
      (root.style as any).zoom = String(scale);
    };

    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, []);

  return null;
}