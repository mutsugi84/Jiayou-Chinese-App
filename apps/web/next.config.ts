import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@jiayou/core", "@jiayou/lang-zh", "@jiayou/content-schema", "@jiayou/ui"],
  pageExtensions: [
    ...(process.env.NODE_ENV === "development" ? ["draft.tsx"] : []),
    "tsx", "ts", "jsx", "js",
  ],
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
