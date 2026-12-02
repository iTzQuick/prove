import { PagePlaceholder } from "@/components/sections/page-placeholder";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("services");

// Segnaposto: i contenuti di questa pagina arrivano nelle prossime fasi.
export default function Page() {
  return <PagePlaceholder page="services" />;
}
