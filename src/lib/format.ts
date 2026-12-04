import { siteConfig } from "../../site.config.mjs";

export function formatDate(date: Date): string {
  return date.toLocaleDateString(siteConfig.locale, {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
