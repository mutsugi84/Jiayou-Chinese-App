import type { NextConfig } from "next";

const config: NextConfig = {
  distDir: process.env.NODE_ENV === "development" && process.env.JIAYOU_TEST_MAGIC_LINK === "1"
    ? ".jiayou-preview/phase1-auth" : ".next",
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
