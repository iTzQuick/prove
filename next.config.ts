import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy. Il sito non carica risorse esterne (font e immagini sono serviti dal
 * sito stesso) e non può essere incorporato in altri siti.
 * 'unsafe-inline' è necessario per gli script di avvio di Next.js nelle pagine statiche e per gli
 * stili inline delle animazioni; 'unsafe-eval' serve solo in sviluppo (ricaricamento a caldo).
 * Se in futuro si aggiungono servizi esterni (statistiche, video, mappe) vanno autorizzati qui.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  // Ignorato dai browser su http: ha effetto solo quando il sito è servito in https.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  // Link tipizzati: un href verso una rotta inesistente diventa un errore TypeScript.
  typedRoutes: true,
  // Non esporre l'header "X-Powered-By: Next.js".
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
