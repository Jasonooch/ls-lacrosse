'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

export default function PreviewAvifHero({
  avifSrcSet,
  alt,
  sizes,
  ...imageProps
}: ImageProps & { avifSrcSet: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <>
      {!failed && (
        <link
          rel="preload"
          as="image"
          type="image/avif"
          imageSrcSet={avifSrcSet}
          imageSizes={sizes}
        />
      )}
      <picture>
        {!failed && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}
        <Image
          {...imageProps}
          alt={alt}
          sizes={sizes}
          loading="eager"
          fetchPriority="high"
          onError={() => setFailed(true)}
        />
      </picture>
    </>
  )
}
