import {
  LegalDocument,
  LegalList,
  Pending,
  type LegalSectionEntry,
} from "@/components/legal/legal-document";
import { SmartLink } from "@/components/ui/smart-link";
import { legal } from "@/content/legal";
import { pages } from "@/content/pages";
import { site } from "@/content/site";
import { booking } from "@/lib/integrations";
import { missingLegalData } from "@/lib/readiness";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("cookie");

/**
 * Pagina Cookie. Il codice del sito non imposta cookie e non usa localStorage o sessionStorage:
 * lo verificano i test automatici su tutte le pagine. Se in futuro verranno aggiunti strumenti
 * che usano cookie, questa pagina va aggiornata (e va valutato il banner di consenso) prima
 * della loro attivazione.
 */
export default function CookiePage() {
  const sections: LegalSectionEntry[] = [
    {
      id: "cookie-del-sito",
      title: "Cookie del sito",
      content: (
        <>
          <p>
            Il sito di {site.name} non imposta cookie e non salva informazioni nel browser tramite
            altre tecnologie simili (come localStorage o sessionStorage).
          </p>
          <p>In particolare, il sito non usa:</p>
          <LegalList
            items={[
              "cookie di profilazione o pubblicitari;",
              "strumenti di statistica o di analisi del traffico;",
              "pixel o tag di piattaforme social e pubblicitarie;",
              "contenuti incorporati di terze parti, come video, mappe o widget social.",
            ]}
          />
          <p>
            I caratteri tipografici sono serviti dallo stesso sito: la visualizzazione delle pagine
            non comporta richieste a servizi esterni.
          </p>
        </>
      ),
    },
    {
      id: "hosting",
      title: "Fornitore di hosting",
      content: (
        <>
          <p>
            Alcuni fornitori di hosting possono impostare propri cookie tecnici, ad esempio per la
            sicurezza o la distribuzione del traffico. La verifica va ripetuta sul sito pubblicato,
            una volta scelto il fornitore.
          </p>
          <p>
            Fornitore di hosting:{" "}
            {legal.providers.hosting ?? (
              <Pending>fornitore e verifica dei cookie in produzione</Pending>
            )}
          </p>
        </>
      ),
    },
    ...(booking.enabled
      ? [
          {
            id: "prenotazione",
            title: "Prenotazione delle consulenze",
            content: (
              <p>
                Il link per prenotare una consulenza apre la piattaforma{" "}
                {legal.providers.booking ?? booking.provider} in una nuova scheda. Il sito non la
                incorpora: eventuali cookie sono impostati da quella piattaforma, sul suo dominio,
                secondo la sua informativa.
              </p>
            ),
          },
        ]
      : []),
    {
      id: "consenso",
      title: "Banner e consenso",
      content: (
        <>
          <p>
            Poiché il sito non installa cookie né strumenti di tracciamento, non è presente un
            banner per la raccolta del consenso.
          </p>
          <p>
            Se in futuro verranno aggiunti strumenti che usano cookie, questa pagina sarà aggiornata
            prima della loro attivazione e, dove necessario, verrà chiesto il consenso.
          </p>
        </>
      ),
    },
    {
      id: "browser",
      title: "Gestione dal browser",
      content: (
        <p>
          Ogni browser permette di vedere ed eliminare i cookie salvati e di bloccarne
          l&apos;installazione, dalle impostazioni sulla privacy. Per sapere come i dati personali
          vengono trattati nel sito, leggi l&apos;
          <SmartLink href={pages.privacy.path}>informativa sulla privacy</SmartLink>.
        </p>
      ),
    },
  ];

  return (
    <LegalDocument
      title={pages.cookie.title}
      intro={`Come il sito di ${site.name} usa, o non usa, cookie e tecnologie simili.`}
      missing={missingLegalData()}
      lastReviewed={legal.lastReviewed}
      sections={sections}
    />
  );
}
