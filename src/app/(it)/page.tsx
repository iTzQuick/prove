import * as motion from "motion/react-client";

import { site } from "@/content/site";

/**
 * Pagina temporanea della Fase 0: verifica che Tailwind CSS e Motion funzionino.
 * I colori sono scritti a mano solo qui; nella Fase 1 diventano design token.
 * Verrà sostituita dalla Home nella Fase 3.
 */
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-[#0F1116] px-6 text-[#F4F2ED] sm:px-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="text-xs font-medium tracking-[0.14em] text-[#8A9099] uppercase">
          {site.positioning}
        </p>
        <h1 className="mt-4 text-5xl font-medium tracking-tight sm:text-7xl">{site.name}</h1>
        <p className="mt-4 text-xl text-[#D8FF43]">{site.payoff}</p>
        <p className="mt-12 text-sm text-[#8A9099]">Sito in costruzione.</p>
      </motion.div>
    </main>
  );
}
