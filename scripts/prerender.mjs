/**
 * Runs at the end of every build. Writes each page as finished HTML, so search
 * engines and slow phones get the words at once, then checks the result. A
 * problem stops the build, and the website that is already live stays up.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

process.env.NODE_ENV = 'production';
const OUT = path.resolve('dist');
const TOOL = path.resolve('dist-prerender');
const { files, written } = await import(pathToFileURL(path.join(TOOL, 'index.js')).href);

const template = readFileSync(path.join(OUT, 'index.html'), 'utf8');
for (const mark of ['<!--head-->', '<!--body-->']) {
  if (template.split(mark).length !== 2) throw new Error(`index.html needs ${mark} exactly once`);
}

const pages = written().map((page) => ({
  ...page,
  html: template.replace('<!--head-->', () => page.head).replace('<!--body-->', () => page.body),
}));

/* --------------------------------- Checks --------------------------------- */

const problems = [];
const check = (page, fine, text) => fine || problems.push(`${page.path}: ${text}`);
const decode = (text) => text.replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const known = new Map(pages.map((page) => [page.path, new Set([...page.html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]))]));
const seen = { title: new Map(), description: new Map() };

for (const page of pages) {
  const { html } = page;
  check(page, (html.match(/<h1[ >]/g) ?? []).length === 1, 'needs exactly one h1');
  check(page, page.title.length <= 65, `title has ${page.title.length} letters, the most is 65`);
  check(page, page.path === '/404' || (page.description.length >= 70 && page.description.length <= 165), `description has ${page.description.length} letters`);
  for (const key of ['title', 'description']) {
    check(page, !seen[key].has(page[key]), `same ${key} as ${seen[key].get(page[key])}`);
    seen[key].set(page[key], page.path);
  }
  check(page, !/<img(?![^>]*\salt=)[^>]*>/.test(html), 'a picture has no alt text');
  const data = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
  check(page, page.path === '/404' || JSON.parse(data ?? 'null')?.['@graph']?.length > 2, 'structured data is missing');
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"]*|#[^"]*)"/g)) {
    const url = new URL(decode(href), `https://x${page.path}`);
    const target = known.get(url.pathname);
    check(page, target, `links to ${href}, which does not exist`);
    if (target && url.hash) check(page, target.has(url.hash.slice(1)), `links to ${href}, but nothing there has that id`);
  }
}
if (problems.length) {
  console.error(`The website was not published:\n${problems.join('\n')}`);
  process.exit(1);
}

/* ---------------------------------- Files --------------------------------- */

for (const page of pages) {
  const file = path.join(OUT, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, page.html);
}
for (const [name, text] of Object.entries(files())) writeFileSync(path.join(OUT, name), text);
rmSync(TOOL, { recursive: true, force: true });
console.log(`${pages.length} pages written and checked.`);
