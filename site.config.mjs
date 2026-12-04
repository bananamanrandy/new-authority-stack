/**
 * Site-wide settings.
 *
 * GitHub Pages (current):
 *   https://bananamanrandy.github.io/new-authority-stack/
 *
 * Custom domain later:
 *   1. Set customDomain to the hostname only, for example "example.com".
 *   2. Add a one-line public/CNAME file with that same hostname.
 *   3. In the repo Settings → Pages, set the custom domain.
 *   The base path switches to "/" on its own. Do not commit a CNAME
 *   until the domain is real — a CNAME file breaks the github.io URL.
 */

export const siteConfig = {
  name: "New Authority Stack",
  locale: "en-US",
  customDomain: "",
  githubOrigin: "https://bananamanrandy.github.io",
  githubBase: "/new-authority-stack",
  analytics: {
    /** Leave false until a measurement id exists. Nothing is injected while this is false. */
    enabled: false,
    /** TODO: paste a GA4 measurement id (G-XXXXXXXX) when an account exists. */
    measurementId: "",
  },
  contact: {
    /** TODO: replace with a real inbox. example.com is a placeholder and will not deliver mail. */
    email: "todo@example.com",
  },
};

export function siteOrigin() {
  const domain = siteConfig.customDomain.trim();
  if (!domain) return siteConfig.githubOrigin;
  if (domain.includes("://") || domain.includes("/")) {
    throw new Error("customDomain must be a bare hostname, such as example.com");
  }
  return `https://${domain}`;
}

/** Leading-slash base path, or "" when a custom domain is set. No trailing slash. */
export function siteBase() {
  if (siteConfig.customDomain.trim()) return "";
  return siteConfig.githubBase.replace(/\/$/, "");
}
