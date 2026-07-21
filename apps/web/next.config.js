/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export: the whole site is pre-rendered to static HTML + client JS.
  // The configurator fetches the catalog and submits quotes from the browser
  // against the API (NEXT_PUBLIC_API_URL), so no server runtime is needed. This
  // also lets the app deploy from the monorepo root without a rootDirectory.
  output: "export",
  // The shared contract package is an internal workspace package; let Next
  // transpile it so it is bundled correctly.
  transpilePackages: ["@pergola/shared"],
  images: {
    // Required for `output: export` (no image optimization server).
    unoptimized: true,
    remotePatterns: [
      // Catalog / marketing imagery served from S3 (added when image slices land).
      { protocol: "https", hostname: "**.amazonaws.com" },
    ],
  },
};

module.exports = nextConfig;
