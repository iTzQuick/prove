import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Link tipizzati: un href verso una rotta inesistente diventa un errore TypeScript.
  typedRoutes: true,
  // Non esporre l'header "X-Powered-By: Next.js".
  poweredByHeader: false,
};

export default nextConfig;
