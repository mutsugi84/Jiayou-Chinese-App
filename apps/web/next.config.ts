import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@jiayou/core", "@jiayou/lang-zh", "@jiayou/content-schema", "@jiayou/ui"],
  pageExtensions: [
    ...(process.env.NODE_ENV === "development" ? ["draft.tsx"] : []),
    "tsx", "ts", "jsx", "js",
  ],
};
export default config;
