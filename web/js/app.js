// The app: draws the page for the address, keeps the header working and handles links without a
// reload. Pages live in pages/ and are loaded only when visited (see router-table.js).
//
// The first page is usually already in the HTML (scripts/build-pages.mjs wrote it), so it shows
// before any script runs; we only make it interactive.
import { resolve, notFound } from './router-table.js';
import { shell, header } from './ui/layout.js';
import { $, store } from './ui/dom.js';
import { SITE, cleanPath, fromHash } from './routes.js';
import { structuredData, ldJSON } from './seo.js';

let cleanup = () => {};
let routeId = 0;
const app = $('#app');

const setMeta = (page, path) => {
  document.title = page.title;
  $('meta[name=description]')?.setAttribute('content', page.description);
  $('link[rel=canonical]')?.setAttribute('href', SITE + path);
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
  for (const data of structuredData(page)) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = ldJSON(data);
    document.head.append(script);
  }
};

function setActive(active) {
  document.querySelectorAll('.mainnav a').forEach((a) => (a.dataset.nav === active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}

/* ---------- header: menu, theme, search ---------- */
function closeMenu() {
  const menu = $('#menu');
  if (!menu || menu.hidden) return false;
  menu.hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  return true;
}
function toggleTheme() {
  const d = document.documentElement;
  d.dataset.theme = d.dataset.theme === 'light' ? 'dark' : 'light';
  store.set('algolab-theme', d.dataset.theme);
}
let search = null;
async function openSearch(from) {
  try {
    search ??= (await import('./ui/search.js')).createSearch(go);
    closeMenu();
    search.open(from);
  } catch (e) { console.error(e); }
}
addEventListener('click', (e) => {
  if (e.target.closest('#menuBtn')) {
    const menu = $('#menu'), open = menu.hidden;
    menu.hidden = !open;
    $('#menuBtn').setAttribute('aria-expanded', String(open));
    return;
  }
  if (e.target.closest('#themeBtn')) return toggleTheme();
  if (e.target.closest('#searchBtn')) return openSearch($('#searchBtn'));
  if (!e.target.closest('#menu')) closeMenu();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && closeMenu()) return $('#menuBtn').focus();
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); openSearch(document.activeElement); }
});

/* ---------- router ---------- */
async function route({ y = 0, first = false } = {}) {
  const me = ++routeId;
  const path = cleanPath(location.pathname);
  const view = () => $('#view');
  const prebuilt = first && view()?.dataset.page === path;
  let found = null, failed = false;
  const slow = setTimeout(() => { if (me === routeId && !prebuilt) view().setAttribute('aria-busy', 'true'); }, 150);
  try { found = await resolve(path); } catch (e) { console.error(e); failed = true; }
  clearTimeout(slow);
  if (me !== routeId) return; // the reader has already gone somewhere else

  cleanup(); cleanup = () => {};
  const page = failed
    ? { title: 'Could not load | AlgoLab', description: '', active: '', html: '<div class="block"><h1 class="h3">Could not load this page</h1><p>Check your connection and reload.</p></div>' }
    : found?.page ?? notFound(path);
  if (!view()) app.innerHTML = shell(page.active, '');
  const main = view();
  main.removeAttribute('aria-busy');
  if (!prebuilt || failed) main.innerHTML = page.html;
  main.dataset.page = path;
  main.dataset.kind = path.split('/')[1] || 'home';
  setMeta(page, path);
  setActive(page.active);
  closeMenu();
  if (found) {
    try { cleanup = found.module.mount(main, found.data) || (() => {}); } catch (e) { console.error(e); }
  }
  if (!first) {
    scrollTo({ top: y, behavior: 'instant' });
    // Keyboard and screen-reader users start at the new page, not at the link they used.
    if (!y) main.focus({ preventScroll: true });
  } else if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

function go(url) {
  const to = new URL(url, location.href);
  history.replaceState({ y: scrollY }, ''); // so Back returns to the same place on this page
  history.pushState(null, '', to.pathname + to.search + to.hash);
  route().then(() => { if (to.hash) document.getElementById(to.hash.slice(1))?.scrollIntoView(); });
}

addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  e.preventDefault();
  // A link to a part of this page: move there, do not redraw.
  if (a.hash && cleanPath(a.pathname) === cleanPath(location.pathname)) {
    history.replaceState(history.state, '', a.hash);
    const target = document.getElementById(a.hash.slice(1));
    closeMenu();
    target?.scrollIntoView({ block: 'start' });
    target?.focus({ preventScroll: true });
    return;
  }
  go(a.getAttribute('href'));
});
const oldAddress = () => { if (!location.hash.startsWith('#/')) return false; history.replaceState(null, '', fromHash(location.hash)); return true; };
addEventListener('popstate', (e) => { const moved = oldAddress(); if (moved || cleanPath(location.pathname) !== $('#view')?.dataset.page) route({ y: e.state?.y ?? 0 }); });
addEventListener('hashchange', () => { if (oldAddress()) route(); });
history.scrollRestoration = 'manual';

const redirected = oldAddress();
if (!$('#view')) app.innerHTML = `${header('')}<main id="view" class="wrap" tabindex="-1"></main>`;
route({ first: !redirected });
