import { SiteShell } from "@/components/layout/site-shell";

// Pagine pubbliche: header, footer e skip link. Il gruppo "(site)" non compare negli URL.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
