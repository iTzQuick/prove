import {
  LegalDocument,
  LegalList,
  Pending,
  type LegalSectionEntry,
} from "@/components/legal/legal-document";
import { SmartLink } from "@/components/ui/smart-link";
import { legal } from "@/content/legal";
import { pages } from "@/content/pages";
import { getPublicContactEmail, site } from "@/content/site";
import { mailtoHref } from "@/lib/href";
import { booking, contactForm } from "@/lib/integrations";
import { missingLegalData } from "@/lib/readiness";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("privacy");

/**
 * Informativa privacy. Descrive solo i trattamenti che il sito effettua davvero, in base alla
 * configurazione: navigazione (hosting), modulo contatti, email, prenotazione esterna.
 * Ogni dato non ancora deciso è mostrato come "Da completare", mai con valori provvisori.
 */
export default function PrivacyPage() {
  const { controller, providers, retention, legalBasis } = legal;
  const privacyEmail = controller.email ?? getPublicContactEmail();

  const sections: LegalSectionEntry[] = [
    {
      id: "titolare",
      title: "Titolare del trattamento",
      content: (
        <>
          <p>
            Il titolare del trattamento dei dati raccolti tramite questo sito è{" "}
            {controller.name ?? <Pending>ragione sociale o nome del titolare</Pending>}.
          </p>
          <LegalList
            items={[
              <>Partita IVA: {controller.vatNumber ?? <Pending>partita IVA</Pending>}</>,
              <>Sede: {controller.address ?? <Pending>sede legale</Pending>}</>,
              <>
                Email per le richieste sulla privacy:{" "}
                {privacyEmail ? (
                  <a href={mailtoHref(privacyEmail)}>{privacyEmail}</a>
                ) : (
                  <Pending>indirizzo email</Pending>
                )}
              </>,
            ]}
          />
        </>
      ),
    },
    {
      id: "navigazione",
      title: "Dati di navigazione",
      content: (
        <>
          <p>
            Quando visiti il sito, il server che lo ospita riceve i dati tecnici necessari a
            mostrare le pagine, come l&apos;indirizzo IP, il tipo di browser, la pagina richiesta,
            la data e l&apos;ora. Il fornitore di hosting può conservarli nei propri registri
            tecnici (log) per il funzionamento e la sicurezza del servizio.
          </p>
          <LegalList
            items={[
              <>
                Fornitore di hosting: {providers.hosting ?? <Pending>fornitore di hosting</Pending>}
              </>,
              <>
                Conservazione dei log:{" "}
                {retention.serverLogs ?? <Pending>tempi di conservazione</Pending>}
              </>,
            ]}
          />
          <p>
            Il sito non usa strumenti di statistica, pixel pubblicitari o sistemi di profilazione, e
            non installa cookie: i dettagli sono nella pagina{" "}
            <SmartLink href={pages.cookie.path}>Cookie</SmartLink>. I caratteri tipografici sono
            serviti dallo stesso sito, senza richieste a servizi esterni.
          </p>
        </>
      ),
    },
    {
      id: "modulo-contatti",
      title: "Modulo di richiesta progetto",
      content: (
        <>
          <p>
            Il modulo della pagina <SmartLink href={pages.contacts.path}>Contatti</SmartLink>{" "}
            raccoglie solo i dati che inserisci: nome e cognome, email, azienda (facoltativa),
            servizio di interesse, budget indicativo (facoltativo), descrizione del progetto e la
            conferma di aver letto questa informativa. Servono esclusivamente per rispondere alla
            tua richiesta.
          </p>
          {contactForm.enabled ? (
            <LegalList
              items={[
                <>
                  Servizio che riceve le richieste:{" "}
                  {providers.contactForm ?? <Pending>servizio di ricezione del modulo</Pending>}
                </>,
                <>
                  Base giuridica: {legalBasis.contactRequests ?? <Pending>base giuridica</Pending>}
                </>,
                <>
                  Conservazione:{" "}
                  {retention.contactRequests ?? <Pending>tempi di conservazione</Pending>}
                </>,
              ]}
            />
          ) : (
            <p>
              Al momento il modulo non è collegato a nessun servizio di ricezione: i dati inseriti
              non vengono inviati né conservati. Questa sezione sarà completata con il servizio
              scelto, la base giuridica e i tempi di conservazione prima dell&apos;attivazione.
            </p>
          )}
          <p>
            I dati non vengono usati per invii promozionali né ceduti a terzi per tali finalità.
          </p>
        </>
      ),
    },
    ...(getPublicContactEmail()
      ? [
          {
            id: "email",
            title: "Messaggi via email",
            content: (
              <p>
                Se scrivi all&apos;indirizzo email indicato nel sito, i dati contenuti nel messaggio
                (indirizzo, nome e testo) sono usati solo per risponderti.
              </p>
            ),
          },
        ]
      : []),
    ...(booking.enabled
      ? [
          {
            id: "prenotazione",
            title: "Prenotazione delle consulenze",
            content: (
              <>
                <p>
                  La prenotazione delle consulenze avviene su una piattaforma esterna (
                  {providers.booking ?? booking.provider}), che si apre in una nuova scheda. I dati
                  inseriti lì sono trattati secondo l&apos;informativa di quella piattaforma.
                </p>
                {providers.booking ? null : (
                  <p>
                    <Pending>ruolo della piattaforma di prenotazione nel trattamento</Pending>
                  </p>
                )}
              </>
            ),
          },
        ]
      : []),
    {
      id: "destinatari",
      title: "Destinatari e trasferimenti",
      content: (
        <>
          <p>
            Oltre al titolare, possono accedere ai dati solo i fornitori indicati in questa pagina,
            nei limiti dei servizi che forniscono. I dati non vengono diffusi.
          </p>
          <p>
            <Pending>
              ruolo dei fornitori nel trattamento (ad esempio responsabili ai sensi dell&apos;art.
              28 del Regolamento)
            </Pending>
          </p>
          <p>
            Eventuali trasferimenti fuori dallo Spazio economico europeo dipendono dai fornitori
            scelti: <Pending>verifica dei trasferimenti e relative garanzie</Pending>
          </p>
        </>
      ),
    },
    {
      id: "diritti",
      title: "I tuoi diritti",
      content: (
        <>
          <p>
            In base agli articoli da 15 a 22 del Regolamento (UE) 2016/679 puoi chiedere al
            titolare:
          </p>
          <LegalList
            items={[
              "l'accesso ai tuoi dati personali;",
              "la rettifica dei dati inesatti;",
              "la cancellazione dei dati;",
              "la limitazione del trattamento;",
              "la portabilità dei dati;",
              "di opporti al trattamento.",
            ]}
          />
          <p>
            Per esercitarli puoi scrivere{" "}
            {privacyEmail ? (
              <>
                a <a href={mailtoHref(privacyEmail)}>{privacyEmail}</a>
              </>
            ) : (
              <>
                all&apos;indirizzo <Pending>email per le richieste sulla privacy</Pending>
              </>
            )}
            . Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati
            personali (<SmartLink href="https://www.garanteprivacy.it">garanteprivacy.it</SmartLink>
            ).
          </p>
        </>
      ),
    },
    {
      id: "modifiche",
      title: "Modifiche a questa informativa",
      content: (
        <p>
          L&apos;informativa viene aggiornata quando cambiano gli strumenti o i servizi usati dal
          sito di {site.name}. La data dell&apos;ultimo aggiornamento è indicata in apertura.
        </p>
      ),
    },
  ];

  return (
    <LegalDocument
      title={pages.privacy.title}
      intro={`Quali dati personali tratta il sito di ${site.name}, per quali finalità e con quali strumenti.`}
      missing={missingLegalData()}
      lastReviewed={legal.lastReviewed}
      sections={sections}
    />
  );
}
