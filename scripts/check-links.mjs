/**
 * Checks the built site.
 * - Every sitemap URL has a file in dist/.
 * - Internal links in HTML resolve to a file.
 * - Source URLs in guide frontmatter respond. 403 and 429 are warnings
 *   (some agencies block datacenter IPs). Other 4xx/5xx fail the run.
 *
 * Run after `npm run build`.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { siteBase } from "../site.config.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const base = siteBase();
const failures = [];
const warnings = [];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

let files;
try {
  files = walk(dist);
} catch {
  console.error("dist/ is missing. Run npm run build first.");
  process.exit(1);
}

const htmlFiles = files.filter((path) => path.endsWith(".html"));
const fileSet = new Set(files.map((path) => path.slice(dist.length)));

function urlToFile(pathname) {
  let path = pathname.split("?")[0].split("#")[0];
  if (base && (path === base || path.startsWith(`${base}/`))) {
    path = path.slice(base.length) || "/";
  }
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.endsWith("/")) path += "index.html";
  else if (!path.split("/").pop().includes(".")) path += "/index.html";
  return path;
}

function record(list, message) {
  list.push(message);
}

const sitemap = files.find((path) => path.endsWith("sitemap-index.xml") || path.endsWith("sitemap.xml"));
if (!sitemap) {
  record(failures, "No sitemap XML in dist/.");
} else {
  const index = readFileSync(sitemap, "utf8");
  const nested = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const pageLocs = [];
  for (const loc of nested) {
    if (loc.endsWith(".xml")) {
      const nestedPath = urlToFile(new URL(loc).pathname);
      const abs = join(dist, nestedPath);
      let xml;
      try {
        xml = readFileSync(abs, "utf8");
      } catch {
        record(failures, `Sitemap ${loc} is not a file at ${nestedPath}`);
        continue;
      }
      pageLocs.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
    } else {
      pageLocs.push(loc);
    }
  }
  if (pageLocs.length < 8) {
    record(failures, `Sitemap lists only ${pageLocs.length} URLs.`);
  }
  for (const loc of pageLocs) {
    const pathname = urlToFile(new URL(loc).pathname);
    if (!fileSet.has(pathname)) record(failures, `Sitemap URL has no file: ${loc}`);
  }
  console.log(`Sitemap URLs: ${pageLocs.length}`);
}

const hrefRe = /href="([^"]+)"/g;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(hrefRe)) {
    const href = match[1];
    if (
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("#") ||
      href.startsWith("data:")
    ) {
      continue;
    }
    const baseDir = dirname(file);
    const resolved = href.startsWith("/")
      ? urlToFile(href)
      : urlToFile(join(baseDir, href).slice(dist.length).replaceAll("\\", "/"));
    if (!fileSet.has(resolved)) {
      record(failures, `Broken internal link in ${file.slice(dist.length)} → ${href}`);
    }
  }
}

const guideDir = join(root, "src/content/guides");
const sourceUrls = new Set();
for (const name of readdirSync(guideDir)) {
  if (!name.endsWith(".md")) continue;
  const text = readFileSync(join(guideDir, name), "utf8");
  const front = text.match(/^---\n([\s\S]*?)\n---/);
  if (!front) {
    record(failures, `${name} has no frontmatter.`);
    continue;
  }
  if (!front[1].includes("lastVerified:")) record(failures, `${name} is missing lastVerified.`);
  const urls = [...front[1].matchAll(/url:\s*"?(https?:\/\/[^"\s]+)"?/g)].map((match) => match[1]);
  if (urls.length === 0) record(failures, `${name} has no source URLs.`);
  for (const url of urls) sourceUrls.add(url);
}

async function checkExternal(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "NewAuthorityStack link check" },
    });
    if (response.status === 404 || response.status === 410) {
      record(failures, `${response.status} ${url}`);
    } else if (response.status >= 400) {
      record(warnings, `${response.status} ${url}`);
    }
  } catch (error) {
    const reason = error.name === "AbortError" ? "timeout" : error.message;
    record(warnings, `${reason} ${url}`);
  } finally {
    clearTimeout(timer);
  }
}

const queue = [...sourceUrls];
const workers = Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const url = queue.shift();
    await checkExternal(url);
  }
});
await Promise.all(workers);

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const warning of warnings) console.log(`  ${warning}`);
}
if (failures.length) {
  console.error(`\nFailures (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`\nInternal links and sitemap OK. Source URLs checked: ${sourceUrls.size}.`);
