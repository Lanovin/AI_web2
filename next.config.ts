import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Skripty webu se spouštějí jednou po načtení stránky (jako dřív site.js)
  reactStrictMode: false,
  poweredByHeader: false,
  serverExternalPackages: ['sharp'],
  // Data a fotky se čtou za běhu – ať jsou součástí serverless balíčku (Vercel)
  outputFileTracingIncludes: { '/**/*': ['./data/*.json', './uploads/**/*'] },
  experimental: {
    // Proxy bufferuje tělo požadavku – nahrávání fotek až 25 MB
    proxyClientMaxBodySize: '30mb',
    // Šetrnější build na stroji s málo pamětí
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
