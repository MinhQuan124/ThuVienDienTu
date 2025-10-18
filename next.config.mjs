/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["localhost"], // cần dòng này
    remotePatterns: [
      {
        protocol: "https",
        hostname: "localhost",
        port: "7095",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
