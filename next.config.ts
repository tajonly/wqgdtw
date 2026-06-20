import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for the small Docker image used on Cloud Run.
  output: "standalone",
  // postgres-js uses dynamic requires that webpack doesn't need to bundle.
  serverExternalPackages: ["postgres", "bcryptjs"],
};

export default nextConfig;
