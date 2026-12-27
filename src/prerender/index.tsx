import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from '../App';
import { company, services, studentHelp } from '../data/content';
import { addressOf, notFound, pages, type Page } from '../data/pages';
import { pictures } from '../data/pictures';
import { schemaFor } from './schema';

/** Used while the website is built, never in the browser. See scripts/prerender.mjs. */

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const headOf = (page: Page) => {
  const meta = (kind: 'name' | 'property', key: string, value: string) => `<meta ${kind}="${key}" content="${escape(value)}" />`;
  const missing = page === notFound;
  return [
    `<title>${escape(page.title)}</title>`,
    meta('name', 'description', page.description),
    meta('name', 'robots', missing ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'),
    meta('name', 'theme-color', page.tone === 'light' ? '#ffffff' : '#000000'),
    ...(missing ? [] : [`<link rel="canonical" href="${addressOf(page)}" />`]),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', company.name),
    meta('property', 'og:locale', 'en_IN'),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    ...(missing ? [] : [meta('property', 'og:url', addressOf(page))]),
    meta('property', 'og:image', `${company.site}/share.jpg`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', `${company.name}. ${company.tagline.join(' ')}`),
    meta('name', 'twitter:card', 'summary_large_image'),
    // Closing tags inside the data would end the script early.
    ...(missing ? [] : [`<script type="application/ld+json">${JSON.stringify(schemaFor(page)).replace(/</g, '\\u003c')}</script>`]),
  ].join('\n    ');
};

const bodyOf = (page: Page) =>
  renderToString(
    <StrictMode>
      <StaticRouter location={page.path} future={{ v7_relativeSplatPath: true }}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );

/** Every page as finished HTML. */
export const written = () =>
  [...pages, notFound].map((page) => ({ path: page.path, title: page.title, description: page.description, head: headOf(page), body: bodyOf(page) }));

const photosOn = (page: Page) => {
  if (page.service) return [pictures[page.service].small];
  return page.path === '/services' ? services.map((service) => pictures[service.slug].small) : [];
};

const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...pages.map(
      (page) =>
        `  <url><loc>${addressOf(page)}</loc><lastmod>${company.updated}</lastmod>${photosOn(page)
          .map((name) => `<image:image><image:loc>${company.site}/photos/${name}.webp</image:loc></image:image>`)
          .join('')}</url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${company.site}/sitemap.xml\n`;

/** A plain-text summary for assistants that look for one. */
const summary = () =>
  [
    `# ${company.name}`,
    '',
    `> ${pages[0].description}`,
    '',
    `Also written ${company.otherNames.join(' or ')}. ${company.city}. ${company.email}, ${company.phone}.`,
    '',
    '## Services',
    '',
    ...services.map((service) => `- [${service.title}](${company.site}/services/${service.slug}): ${service.description}`),
    '',
    '## Students and research',
    '',
    ...studentHelp.map((item) => `- [${item.title}](${company.site}/students): ${item.description}`),
    '',
    '## More',
    '',
    ...pages.filter((page) => ['/technology', '/about', '/contact'].includes(page.path)).map((page) => `- [${page.name}](${addressOf(page)}): ${page.description}`),
    '',
  ].join('\n');

export const files = () => ({ 'sitemap.xml': sitemap(), 'robots.txt': robots(), 'llms.txt': summary() });
