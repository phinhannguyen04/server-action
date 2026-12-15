import type { NextConfig } from "next";

// Địa chỉ Ssts.Api. Giá trị được đọc lúc `next dev` / `next build`.
const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:5080";

const nextConfig: NextConfig = {
  /* config options here */

  /** Khai báo oracledb trong nextjs.*/
  serverExternalPackages: ["oracledb"],
  
  // Trình duyệt gọi /api cùng origin, Next.js chuyển tiếp sang Ssts.Api nên không cần CORS
  rewrites: async () => [{ source: "/api/:path*", destination: `${apiBaseUrl}/api/:path*` }],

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
