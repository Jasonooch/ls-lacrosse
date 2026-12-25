// Large photos: as AVIF this is a third to a quarter of the size of Payload's 875px WebP
export const HERO_QUALITY = 60

// Dark gray 1x1 SVG placeholder for news images (dark overlay cards)
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect fill="#111827"/></svg>'
export const NEWS_BLUR_DATA_URL = `data:image/svg+xml;base64,${btoa(svg)}`
