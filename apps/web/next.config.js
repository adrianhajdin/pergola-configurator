/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The shared contract package is an internal workspace package; let Next
  // transpile it so it is bundled correctly for both server and client.
  transpilePackages: ["@pergola/shared"],
  images: {
    remotePatterns: [
      // Catalog / marketing imagery served from S3 (added when image slices land).
      { protocol: "https", hostname: "**.amazonaws.com" },
    ],
  },
};

module.exports = nextConfig;
