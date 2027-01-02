// Security headers for the CABEX Quiz web application.
// Keep CSP deployment-specific until the production realtime/API origins are known.
const appHost = process.env.APP_URL ? new URL(process.env.APP_URL).hostname : "localhost";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

export default {
  poweredByHeader: false,
  allowedDevOrigins: [appHost],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
