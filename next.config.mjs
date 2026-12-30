/** @type {import('next').NextConfig} */
const nextConfig = {
  // Film frames (hundreds of MB across tiers) only change when a sequence is re-exported: let browsers
  // reuse them across visits instead of revalidating a thousand files, refreshing in the background.
  async headers() {
    return ["sequence-uhd", "sequence", "sequence-lo", "sequence-portrait", "sequence-portrait-lo"].map((root) => ({
      source: `/${root}/:path*`,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
    }));
  },
  // Drop Merge used to live at /onepiece: old links and shares land on its new address.
  async redirects() {
    return [
      { source: "/onepiece", destination: "/drop-merge", permanent: true },
      { source: "/onepiece/:path*", destination: "/drop-merge/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/drop-merge", destination: "/drop-merge/index.html" },
        { source: "/drop-merge/", destination: "/drop-merge/index.html" },
        { source: "/mrMiao", destination: "/mrMiao/index.html" },
        { source: "/mrMiao/", destination: "/mrMiao/index.html" },
      ],
    };
  },
};

export default nextConfig;
