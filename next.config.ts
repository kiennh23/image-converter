import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a self-contained server bundle in `.next/standalone` for Docker.
  output: "standalone",
  // `sharp` is auto-included in Next.js' default external packages list, but we
  // list it explicitly so the native binary is never bundled by Turbopack.
  serverExternalPackages: ["sharp"],
  // Allow larger request bodies for the upload/convert route handlers. The hard
  // per-file limit (50MB) is enforced in application code; this raises the proxy
  // ceiling so batches of large images are not truncated.
  experimental: {
    proxyClientMaxBodySize: "60mb",
  },
  poweredByHeader: false,
};

export default nextConfig;
