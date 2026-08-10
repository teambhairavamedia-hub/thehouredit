/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /* Nothing gained by advertising the framework */
  poweredByHeader: false,

  /* The markup is carried over verbatim from the original static build, which
     uses plain <img> tags pointed at remote URLs. remotePatterns is declared
     anyway so any component that does move to next/image works without a
     config change first. */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          /* Cheap, uncontroversial hardening. No CSP here: Clerk injects its own
             scripts and frames, and a wrong policy breaks sign-in silently —
             that belongs in its own pass with the Clerk domains enumerated. */
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
