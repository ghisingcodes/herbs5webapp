/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'export',
  reactStrictMode: true,
  experimental: {
    // allow dev requests from these origins
    allowedDevOrigins: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  },
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  // Ensure proper build generation
  generateBuildId: async () => {
    return 'build-' + Date.now()
  }
}

module.exports = nextConfig 