import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'" + (process.env.NODE_ENV === "development" ? " ws:" : ""),
  "media-src 'self'",
  "frame-src 'self' https://www.youtube.com https://youtube.com https://youtu.be",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: fileURLToPath(new URL("../../", import.meta.url)),
  outputFileTracingIncludes: { "/api/strokes": ["../../content/zh/strokes/*.json", "../../content/zh/strokes/ARPHICPL.TXT"] },
  distDir: process.env.NODE_ENV === "development" && process.env.JIAYOU_G1_E2E === "1"
    ? ".jiayou-preview/g1-e2e"
    : process.env.NODE_ENV === "development" && process.env.JIAYOU_TEST_MAGIC_LINK === "1"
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
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }, {
      // Preserve the browser Origin on same-origin native Server Action form submissions.
      source: "/tai-khoan",
      headers: [{ key: "Referrer-Policy", value: "same-origin" }],
    }];
  },
  async rewrites() {
    return {
      beforeFiles: process.env.NODE_ENV === "development" && process.env.JIAYOU_TEST_MAGIC_LINK === "1" ? [
        { source: "/lesson", destination: "/dev/p1-lesson" },
        { source: "/review", destination: "/dev/p1-activity?view=review" },
        { source: "/progress", destination: "/dev/p1-activity?view=progress" },
      ] : [],
    };
  },
};
export default config;
