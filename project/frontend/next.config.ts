import type { NextConfig } from 'next';

const serverBuild = process.env.SERVER_BUILD === '1';

const nextConfig: NextConfig = {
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
