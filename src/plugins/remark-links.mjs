import { readFileSync } from "node:fs";
import { visit } from "unist-util-visit";
import { siteBase } from "../../site.config.mjs";

const affiliates = JSON.parse(
  readFileSync(new URL("../data/affiliates.json", import.meta.url), "utf8"),
);

/**
 * Rewrites two kinds of markdown links:
 * - partner:some-id → the URL in src/data/affiliates.json
 *   rel="sponsored nofollow noopener" when that entry has affiliate: true
 * - /path → prefixed with the GitHub Pages base (no-op on a custom domain)
 */
/** Wraps markdown tables so wide fee tables scroll instead of stretching the page. */
export function rehypeTableScroll() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || !parent || index == null) return;
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-scroll"] },
        children: [node],
      };
    });
  };
}

export function remarkLinks() {
  const base = siteBase();
  return (tree) => {
    visit(tree, "link", (node) => {
      if (typeof node.url !== "string") return;

      if (node.url.startsWith("partner:")) {
        const id = node.url.slice("partner:".length);
        const partner = affiliates[id];
        if (!partner?.url) {
          throw new Error(
            `Unknown partner id "${id}". Add it to src/data/affiliates.json.`,
          );
        }
        node.url = partner.url;
        node.data ??= {};
        node.data.hProperties ??= {};
        node.data.hProperties.target = "_blank";
        node.data.hProperties.rel = partner.affiliate
          ? "sponsored nofollow noopener"
          : "noopener";
        return;
      }

      if (node.url.startsWith("/") && !node.url.startsWith("//")) {
        node.url = `${base}${node.url}`;
      }
    });
  };
}
