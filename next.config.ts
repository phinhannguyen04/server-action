import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  /** Khai báo oracledb trong nextjs.*/
  serverExternalPackages: ["oracledb"],
  
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
