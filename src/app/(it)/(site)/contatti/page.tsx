import { PagePlaceholder } from "@/components/sections/page-placeholder";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { getPublicContactEmail } from "@/content/site";
import { mailtoHref } from "@/lib/href";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("contacts");

// Segnaposto: la pagina completa arriva nella Fase 6.
// L'email compare solo quando in src/content/site.ts c'è un indirizzo reale.
export default function Page() {
  const email = getPublicContactEmail();

  return (
    <PagePlaceholder page="contacts">
      {email ? (
        <div>
          <Text size="small" tone="muted">
            Nel frattempo puoi scriverci direttamente:
          </Text>
          <TextLink
            variant="standalone"
            href={mailtoHref(email)}
            className="mt-3 font-display text-h3"
          >
            {email}
          </TextLink>
        </div>
      ) : null}
    </PagePlaceholder>
  );
}
