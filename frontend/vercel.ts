const productionApi = "https://shareharvest-891e.onrender.com";
const previewApi = "https://shareharvest-staging-api.onrender.com";

// Vercel exposes VERCEL_ENV during configuration/build when system
// environment variables are enabled for the project. Fail closed to staging
// for local, preview, or unknown environments; only production uses live API.
const apiOrigin = process.env.VERCEL_ENV === "production"
  ? productionApi
  : previewApi;

export const config = {
  rewrites: [
    {
      source: "/api/:path*",
      destination: `${apiOrigin}/api/:path*`,
    },
    {
      source: "/(.*)",
      destination: "/index.html",
    },
  ],
};
