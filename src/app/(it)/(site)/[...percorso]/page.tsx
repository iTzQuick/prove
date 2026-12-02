import { notFound } from "next/navigation";

/**
 * Intercetta ogni URL senza una pagina corrispondente e mostra la 404 del sito
 * (src/app/(it)/not-found.tsx) con risposta HTTP 404. Necessario perché il root layout
 * vive nel route group "(it)": senza questa rotta Next userebbe la sua 404 generica.
 */
export default function CatchAllNotFound() {
  notFound();
}
