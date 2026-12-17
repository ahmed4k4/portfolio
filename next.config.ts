import type { NextConfig } from 'next'
const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  images: { formats: ['image/avif', 'image/webp'], remotePatterns: [] },
  async rewrites() {
    // Old direct links (/cv/<file>) keep working but now go through the tracked download endpoint.
    return { beforeFiles: [{ source: '/cv/:name', destination: '/api/cv/:name' }], afterFiles: [], fallback: [] }
  },
  async headers() {
    return [
      { source: '/projects/gallery/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/preview/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/(favicon.ico|favicon.svg|icon-48.png|icon-96.png|icon-192.png|apple-touch-icon.png|site.webmanifest)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ] },
    ]
  },
}
export default nextConfig
