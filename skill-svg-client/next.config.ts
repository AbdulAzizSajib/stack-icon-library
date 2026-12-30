/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Icon uploads pass through server actions. The default of 1 MB is below
      // the 2 MB icon limit; 10 MB matches the API and leaves room for bulk paste.
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/svg/**',
      },
      {
        protocol: 'https',
        hostname: 'skill-svg-server.vercel.app',
        pathname: '/svg/**',
      },
      // ✅ Add this new pattern for stack-symbols
      {
        protocol: 'https',
        hostname: 'stack-symbols.vercel.app',
        pathname: '/svg/**',
      },
    ],
  },
};

module.exports = nextConfig;
