'use client'

import { useState } from 'react'

const hero = '/_next/image?url=%2Fapi%2Fmedia%2Ffile%2FandoDay%2520(1).webp&w=640&q=70'

export default function PreviewHeroFormat() {
  const [result, setResult] = useState('Ready to check the 640 px Ando Day hero.')
  return (
    <section className="container py-8">
      <h1>Preview hero format</h1>
      <button
        type="button"
        className="my-4 rounded border px-4 py-2"
        onClick={async () => {
          setResult('Checking image responses…')
          try {
            const acceptedFormats = ['image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8', 'image/jpeg']
            const reports = await Promise.all(acceptedFormats.map(async (accept) => {
              const response = await fetch(hero, { headers: { Accept: accept } })
              const bytes = new Uint8Array(await response.arrayBuffer())
              const signature = new TextDecoder().decode(bytes.slice(4, 12))
              return {
                accept,
                status: response.status,
                contentType: response.headers.get('content-type'),
                bytes: bytes.length,
                avifSignature: signature === 'ftypavif',
              }
            }))
            setResult(JSON.stringify(reports, null, 2))
          } catch (error) {
            setResult(String(error))
          }
        }}
      >
        Check hero responses
      </button>
      <pre aria-live="polite">{result}</pre>
    </section>
  )
}
