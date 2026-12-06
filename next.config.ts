import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      { source: "/percorso", destination: "/questionario", permanent: false },
      { source: "/percorso/inizia", destination: "/questionario", permanent: false },
      { source: "/acquista", destination: "/questionario", permanent: false },
      { source: "/acquista/fatto", destination: "/account", permanent: false },
      { source: "/cookie", destination: "/privacy#cookie", permanent: false },
      { source: "/recesso", destination: "/termini#recesso", permanent: false },
    ];
  },
};

export default nextConfig;
