import type { NextConfig } from "next";

// Static export: Firebase Hosting serves plain files from out/, no server.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
