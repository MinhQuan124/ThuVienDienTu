/** @type {import('next').NextConfig} */

const isProduction = process.env.NODE_ENV === "production";

// ==========================================
// HTTP SECURITY HEADERS
// ==========================================
const securityHeaders = [
  // 1. Content-Security-Policy
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https:",
      "connect-src 'self' https: wss:",
      "frame-src 'self' https:",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },

  // 2. X-Content-Type-Options
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },

  // 3. X-Frame-Options
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },

  // 4. Referrer-Policy
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
];

// ==========================================
// NEXT.JS CONFIGURATION
// ==========================================
const nextConfig = {
  // Không tiết lộ framework qua HTTP Response Header
  poweredByHeader: false,

  // Cấu hình hình ảnh
  images: {
    domains: ["localhost"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "localhost",
        port: "7095",
        pathname: "/images/**",
      },
    ],
  },

  // Cấu hình HTTP Security Headers
  async headers() {
    const headers = [...securityHeaders];

    // 5. Strict-Transport-Security
    // Chỉ bật trên môi trường production HTTPS
    if (isProduction) {
      headers.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000",
      });
    }

    return [
      {
        source: "/:path*",
        headers,
      },
    ];
  },
};

export default nextConfig;
