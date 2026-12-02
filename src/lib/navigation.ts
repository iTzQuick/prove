/** Vero se il percorso corrente corrisponde alla voce di menu (o a una sua sottopagina). */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
