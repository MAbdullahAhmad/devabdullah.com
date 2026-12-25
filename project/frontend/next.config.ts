import type { NextConfig } from 'next';

const serverBuild = process.env.SERVER_BUILD === '1';

const nextConfig: NextConfig = {
  // Picture names change with their content, so a resized copy stays valid.
  images: { minimumCacheTTL: 31536000 },
  poweredByHeader: false,
  // One address for every page: https, without www.
  redirects: () =>
    Promise.resolve([
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.devabdullah.com' }],
        destination: 'https://devabdullah.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          { type: 'host', value: 'devabdullah.com' },
          // how Cloudflare says that the visitor came over http
          { type: 'header', key: 'cf-visitor', value: '.*"http".*' },
        ],
        destination: 'https://devabdullah.com/:path*',
        permanent: true,
      },
    ]),
  // The scene's files never change under the same name; see `film/files.ts`.
  headers: () =>
    Promise.resolve([
      {
        source: '/film/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]),
  typescript: {
    // CI runs `npm run typecheck`; avoid duplicating the TypeScript worker on the
    // memory-constrained production host.
    ignoreBuildErrors: serverBuild,
  },
  experimental: serverBuild
    ? {
        cpus: 1,
        parallelServerBuildTraces: false,
        parallelServerCompiles: false,
        staticGenerationMaxConcurrency: 1,
        staticGenerationMinPagesPerWorker: 100,
        webpackBuildWorker: false,
        workerThreads: false,
        webpackMemoryOptimizations: true,
      }
    : {},
};

export default nextConfig;
