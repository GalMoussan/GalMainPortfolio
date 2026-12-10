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
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/onepiece", destination: "/onepiece/index.html" },
        { source: "/onepiece/", destination: "/onepiece/index.html" },
        { source: "/mrMiao", destination: "/mrMiao/index.html" },
        { source: "/mrMiao/", destination: "/mrMiao/index.html" },
      ],
    };
  },
};

export default nextConfig;
