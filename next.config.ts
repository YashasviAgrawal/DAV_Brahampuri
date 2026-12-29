import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Parent feedback can include a photo (it is shrunk in the browser first).
    serverActions: { bodySizeLimit: "3mb" },
  },
};

export default nextConfig;
