// Vercel evaluates this configuration at build time.
// Preview and non-production deployments use the isolated staging API.
// Only Production deployments are routed to the production API.
const rewrites = process.env.VERCEL_ENV === "production"
  ? [
      {
        source: "/api/:path*",
        destination: "https://shareharvest-891e.onrender.com/api/:path*",
      },
      {
        source: "/(.*)",
        destination: "/index.html",
      },
    ]
  : [
      {
        source: "/api/:path*",
        destination: "https://shareharvest-staging-api.onrender.com/api/:path*",
      },
      {
        source: "/(.*)",
        destination: "/index.html",
      },
    ];

export const config = {
  rewrites,
};
