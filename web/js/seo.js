// Structured data for a page. The build writes it into the HTML; the app keeps it current after
// a navigation without a reload. Only what the page really shows is described.
import { SITE } from './routes.js';

export function structuredData(page) {
  const out = [...(page.ld ?? [])];
  if (page.crumbs?.length) {
    out.push({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [['Home', '/'], ...page.crumbs].map(([name, at], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + at })),
    });
  }
  return out;
}

/** JSON that is safe inside a <script> element. */
export const ldJSON = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
