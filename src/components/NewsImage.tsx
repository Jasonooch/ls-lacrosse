'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

export default function NewsImage({
  cdnSrc,
  src,
  alt,
  ...props
}: ImageProps & { cdnSrc?: string }) {
  const [failedSource, setFailedSource] = useState<string>()
  const useCdn = cdnSrc && failedSource !== cdnSrc
  return (
    <Image
      {...props}
      alt={alt}
      src={useCdn ? cdnSrc : src}
      unoptimized={useCdn ? true : props.unoptimized}
      onError={useCdn ? () => setFailedSource(cdnSrc) : props.onError}
    />
  )
}
