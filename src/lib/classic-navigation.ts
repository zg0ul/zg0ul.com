// The browser owns fragments. Project pages return to the city's project
// list, even when the current URL points into a case-study section.
export function cityPath(pathname: string, hash: string) {
  const prefix = pathname.split("/")[1] === "ar" ? "/ar" : "";
  const path = pathname.slice(prefix.length);
  if (path === "/about" && hash === "#awards") return (prefix || "/") + "#stage";
  if (path.startsWith("/projects/")) return (prefix || "/") + "#more";
  return pathname + hash;
}
