# Contributing

Guides are markdown files. The index, category pages, and sitemap update from those files at build time.

The full nightly-page steps, frontmatter fields, and sourcing rules are in [AGENTS.md](AGENTS.md). Read that before adding a page. The short version:

1. Add `src/content/guides/<slug>.md` with the frontmatter in AGENTS.md.
2. Cite the agency or the company page you actually opened. If a fee is not printed there, write "not published".
3. Do not invent fees, ratings, rankings, or reviews, and do not paste another site's copy.
4. Point company links at `src/data/affiliates.json` with a `partner:` link. Leave `affiliate: false` until a real affiliate URL exists.
5. Run `npm run check` and fix what it reports.

`npm run check` builds the site and then checks the sitemap, internal links, and source URLs.

The site is not legal, insurance, or financial advice. Corrections should name the page and the primary source.
