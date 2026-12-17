// Where the studio may send someone after they sign in: only back inside the studio, so a crafted link
// (/admin/sign-in?next=https://elsewhere) can't bounce a person off the site.
export function safeNext(next: string | null) {
  if (!next) return "/admin";
  if (/^\/admin\/oauth\/authorize\?[^\s\\]*$/.test(next)) return next;
  if (/^\/admin(\/[a-z-]+)?(\?[\w=&%.-]*)?$/.test(next)) return next;
  return "/admin";
}

