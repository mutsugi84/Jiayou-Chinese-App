import type { NextConfig } from "next";

const config: NextConfig = {
  distDir: process.env.NODE_ENV === "development" && process.env.JIAYOU_TEST_MAGIC_LINK === "1"
    ? ".jiayou-preview/phase1-auth" : ".next",
  transpilePackages: ["@jiayou/core", "@jiayou/lang-zh", "@jiayou/content-schema", "@jiayou/ui"],
  pageExtensions: [
    ...(process.env.NODE_ENV === "development" ? ["draft.tsx"] : []),
    "tsx", "ts", "jsx", "js",
  ],
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }];
  },
  async rewrites() {
    return {
      beforeFiles: process.env.NODE_ENV === "development" ? [
        { source: "/lesson", destination: "/dev/p1-lesson" },
        { source: "/review", destination: "/dev/p1-activity?view=review" },
        { source: "/progress", destination: "/dev/p1-activity?view=progress" },
      ] : [],
    };
  },
};
export default config;
