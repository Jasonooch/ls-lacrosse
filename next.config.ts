import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'global.divhunt.com' },
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
    ],
    // Max display width is 875px — drop unused larger breakpoints to reduce Vercel transformations
    deviceSizes: [640, 750, 875],
    imageSizes: [64, 120, 256, 384],
    // Cache optimized images for 30 days (only applies to fallback non-Payload images)
    minimumCacheTTL: 2592000,
  },
  // Season and page used to be query params, which forced a render on every request
  redirects: async () => [
    ...['/varsity/schedule', '/varsity/coaches'].map((source) => ({
      source,
      has: [{ type: 'query' as const, key: 'year', value: '(?<year>\\d{4})' }],
      destination: `${source}/:year`,
      permanent: true,
    })),
    {
      source: '/news',
      has: [{ type: 'query', key: 'page', value: '(?<page>[1-9]\\d*)' }],
      destination: '/news/page/:page',
      permanent: true,
    },
  ],
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
