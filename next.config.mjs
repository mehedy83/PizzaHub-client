/** @type {import('next').NextConfig} */
// Proxy API + auth through the client origin so session cookies are
// first-party. Brave/Chrome block cross-site cookies, which made
// Google login appear to succeed but show "not logged in" (TogetherWe lesson).
const serverUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${serverUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
