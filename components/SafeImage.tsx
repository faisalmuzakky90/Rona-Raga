'use client';

import Image, { ImageProps } from 'next/image';
import { useState } from 'react';

const FALLBACK = '/images/product-img.png';

export default function SafeImage(props: ImageProps) {
  const [src, setSrc] = useState<string | typeof props.src>(props.src);

  return (
    <Image
      {...props}
      src={src}
      onError={() => {
        if (src !== FALLBACK) {
          setSrc(FALLBACK);
        }
      }}
    />
  );
}