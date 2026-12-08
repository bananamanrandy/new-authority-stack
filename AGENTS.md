# Adding a page

This site is a static Astro build. One guide is one markdown file. The home page, category page, sitemap, and internal lists pick it up on the next build. Do not edit those templates to add a single guide.

Suggested public name if the site is ever renamed: "New Carrier Setup". The repo and the current title stay "New Authority Stack".

## Add a nightly page

1. Create `src/content/guides/<slug>.md`. The slug is the URL: `/guides/<slug>/`. Use lowercase words separated by hyphens.
2. Fill the frontmatter below. All of it is required except `faq`, `draft`, and `seoTitle`.
3. Write the body in markdown. Link a company with `[Name](partner:id)` only when that id exists in `src/data/affiliates.json`. Link a specific citation with the normal `https://` URL of the page you read.
4. From the repo root, run `npm run check`. That builds the site and checks internal links, the sitemap, and source URLs.
5. Commit the markdown file. If you added a partner, commit `src/data/affiliates.json` in the same commit.

A page with `draft: true` is type-checked and then left out of the build. Remove the line, or set it to false, when the page is ready.

### Frontmatter

```yaml
---
title: "Short specific title"
# Optional. Document <title> when `title` plus the site name runs past 65 characters.
# The visible h1 stays `title`. Keep seoTitle at 65 characters or fewer.
# seoTitle: "Shorter title with the same meaning"
description: "One or two sentences, 40 to 170 characters. This is the meta description. Say what the page actually contains."
category: factoring # factoring | fuel-cards | elds | insurance | compliance
published: 2026-12-04
lastVerified: 2026-12-04
affiliate: false # true if the body uses partner: links
sources:
  - title: "Page title as published"
    url: "https://example.gov/the-exact-page"
    publisher: "Agency or company"
# Optional. Include only when the questions and answers are also true on the page.
# FAQPage JSON-LD is emitted only in that case.
faq:
  - question: "A question a new carrier would ask"
    answer: "The answer, in the same words the page shows. No extra claims."
---
```

`category` has to be one of the five slugs. Those category pages already exist. A new category is a code change in `src/data/categories.ts` and the schema in `src/content.config.ts`, not a nightly task.

`lastVerified` is the date you opened the sources. The guide template prints it. Do not leave a stale date on a page you rewrote.

`description` is the unique meta description. Do not reuse another page's sentence.

The guide template adds the title, the disclosure line (when `affiliate` is true), the FAQ block, the sources list, breadcrumbs, canonical URL, Open Graph tags, and Article plus BreadcrumbList JSON-LD. You write the body, not a second `<h1>`.

## Sourcing rules

- A fact needs a primary source: the agency that requires it, or the company the sentence is about. Link that page in `sources` and, when a sentence is easy to doubt, in the paragraph.
- Use the company's own site for its fees and contract terms. Do not use a comparison blog, a forum, a salesperson, or another guide as the source of a number.
- If the page does not state the fee, write **not published**. Do not estimate, average, or fill in a "typical" number of your own. You may quote a company's own "typical range" sentence if you say it is their description, not a price for an account.
- Do not invent ratings, rankings, star scores, "best for new authority" awards, or review quotes. Alphabetical order is the default.
- Do not scrape or paste another site's paragraphs. Summarize the rule in your own sentences and cite it.
- Do not publish a calculator result, a chat reply, or a quote you were given privately as if the company posted it.
- If two official pages disagree, quote both and name the dates. Do not pick a winner.
- If you cannot open the page, leave the claim out.
- No legal, insurance, or financial advice. Describe the filing or the clause. Tell the reader to confirm it.

## Affiliate links

`src/data/affiliates.json` maps an id to one URL:

```json
"example-factor": {
  "name": "Example Factor",
  "url": "https://example.com/official-page",
  "affiliate": false
}
```

- New companies start with `affiliate: false` and the official URL.
- In markdown: `[Example Factor](partner:example-factor)`.
- When a real affiliate URL exists, change `url` and set `affiliate` to `true`. The build then sets `rel="sponsored nofollow noopener"`. Do not hand-write that `rel` in the markdown.
- Set the guide's `affiliate` frontmatter to `true` if the body contains any `partner:` link. The disclosure line is tied to that flag.
- Do not add a partner you cannot point at a real company page.

## Build and link check

```bash
npm install   # first time
npm run dev   # local preview
npm run check # production build, then scripts/check-links.mjs
```

`npm run check` fails when:

- a guide is missing frontmatter, `lastVerified`, or source URLs
- the sitemap is missing or lists a URL with no file
- an internal link does not resolve in `dist/`
- a source URL returns 404 or 410

Other HTTP errors (including 403, 429, and 5xx) and timeouts are warnings. Some government and vendor sites block automated requests. Open a warned URL yourself before you treat it as a bad citation.

Node 20 or newer. The GitHub Actions workflow uses Node 22.

## Hosting and the base path

The live site is GitHub Pages from `.github/workflows/pages.yml`, source "GitHub Actions":

`https://bananamanrandy.github.io/new-authority-stack/`

`site.config.mjs` holds the origin and the base path. Page templates use `import.meta.env.BASE_URL`. Markdown root paths (`/guides/...`) are prefixed in `src/plugins/remark-links.mjs`. Do not hard-code `https://bananamanrandy.github.io`.

### Custom domain later

1. Set `customDomain` in `site.config.mjs` to the bare hostname (`example.com`, no `https://`).
2. Add `public/CNAME` containing that same hostname, one line.
3. In the repo's Pages settings, save the custom domain.
4. Rebuild. The base path becomes `/`.

Do not add `public/CNAME` before the domain exists. It takes the github.io URL offline.

## Ads and analytics

Ad slots are empty boxes in `src/components/AdSlot.astro`. Do not paste ad code until there is an account. There is a slot above the content and a slot in the rail.

Analytics does not load. In `site.config.mjs`, `analytics.enabled` is `false` and `measurementId` is empty. Set both, to a real GA4 id starting with `G-`, only after the privacy page is updated to say the tracker is on.

## Search Console

Two Google Search Console verification artifacts are required on every deploy. Do not remove either one.

- The meta tag in `src/layouts/Base.astro`: `<meta name="google-site-verification" content="XuChl0j7GvRpM7vMRZ2oiH1ekdyiuJFRfMkngj7UkoM" />`. It has to stay in the shared head so it is on every page, including the homepage.
- The static file `public/google366fdbe7e6bb3751.html`. Its only content is the line `google-site-verification: google366fdbe7e6bb3751.html`. Leave it in `public/` so Astro copies it unchanged and does not add it to the sitemap.

## Contact

`contact.email` in `site.config.mjs` is `prop.dees@gmail.com`. The contact page is a mailto link. No form service is connected.

## What not to change for a single page

Do not add a route, a nav item, or a sitemap entry by hand. Do not restyle the site, and do not add a JavaScript framework. A guide that needs a new layout is a separate change, not part of the nightly page.
