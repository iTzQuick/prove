import { PagePlaceholder } from "@/components/sections/page-placeholder";
import { Text } from "@/components/ui/text";
import { TextLink } from "@/components/ui/text-link";
import { site } from "@/content/site";
import { mailtoHref } from "@/lib/href";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("contacts");

// Segnaposto: la pagina completa arriva nella Fase 6. Il contatto email è già attivo.
export default function Page() {
  return (
    <PagePlaceholder page="contacts">
      <div>
        <Text size="small" tone="muted">
          Nel frattempo puoi scriverci direttamente:
        </Text>
        <TextLink
          variant="standalone"
          href={mailtoHref(site.contactEmail)}
          className="mt-3 font-display text-h3"
        >
          {site.contactEmail}
        </TextLink>
      </div>
    </PagePlaceholder>
  );
}
