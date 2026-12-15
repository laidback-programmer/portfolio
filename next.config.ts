import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "pbkjtkohwuovcugueokb.supabase.co", pathname: "/storage/v1/object/public/doodles/**" }],
  },
  experimental: {
    scrollRestoration: false,
  },
};


export default nextConfig;
