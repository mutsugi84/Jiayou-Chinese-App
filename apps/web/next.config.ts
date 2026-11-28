import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@jiayou/core", "@jiayou/lang-zh", "@jiayou/content-schema", "@jiayou/ui"],
};
export default config;
