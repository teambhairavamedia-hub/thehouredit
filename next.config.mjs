/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /* The markup is carried over verbatim from the original static build, which
     uses plain <img> tags pointed at remote URLs. Nothing here is served through
     next/image, so no remote patterns are needed. */
};

export default nextConfig;
