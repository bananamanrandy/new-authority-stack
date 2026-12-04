import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { siteOrigin, siteBase } from "./site.config.mjs";
import { rehypeTableScroll, remarkLinks } from "./src/plugins/remark-links.mjs";

const base = siteBase();

export default defineConfig({
  site: siteOrigin(),
  base: base || "/",
  trailingSlash: "always",
  integrations: [sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkLinks],
      rehypePlugins: [rehypeTableScroll],
    }),
  },
});
