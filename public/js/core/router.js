import { $, esc } from './dom.js';
import { state } from './state.js';
import { pageCache } from './pageCache.js';
import { closeSheet } from './ui.js';
import { skeleton } from '../components.js';
import { views } from '../views/index.js';

const PUBLIC_VIEWS = new Set(['login', 'signup', 'splash']);
let renderId = 0; // lets a slow response notice that the user already navigated elsewhere

export const navigate = (hash) => {
  location.hash = hash;
};

/** Splits "#/p/data" into { name: 'p', arg: 'data', path: 'p/data' }. */
function parseHash() {
  const path = (location.hash || '#/').replace(/^#\/?/, '');
  const [name = '', arg] = path.split('/').filter(Boolean);
  return { path, name, arg };
}

const errorPage = (message) => `
  <div class="p nonav">
    <div class="cd" style="text-align:center;padding:30px">
      <b>تعذّر تحميل الصفحة</b>
      <div class="m" style="margin:8px 0 14px">${message}</div>
      <button class="bt" id="retry">إعادة المحاولة</button>
    </div>
  </div>`;

/**
 * Renders the current route.
 * @param fromNavigation  when true, a cached copy of the page is shown immediately
 *                        while fresh data loads; after a write we always load fresh.
 */
export async function render(fromNavigation = false) {
  const id = ++renderId;
  const { path, name, arg } = parseHash();
  const viewName = name || (state.token ? 'home' : 'splash');
  const root = $('#app');

  if (!PUBLIC_VIEWS.has(viewName) && !state.token) return navigate('#/login');
  if (state.token && (viewName === 'login' || viewName === 'signup')) return navigate('#/home');
  const view = views[viewName];
  if (!view) return navigate(state.token ? '#/home' : '#/login');

  const ctx = { arg, refresh: () => render(), navigate };
  closeSheet();

  const cached = fromNavigation && view.cache ? pageCache.get(path) : null;
  if (cached) {
    root.innerHTML = cached;
    window.scrollTo(0, 0);
    view.bind?.(root, ctx);
  } else if (!PUBLIC_VIEWS.has(viewName)) {
    // Nothing to show yet: a skeleton right away feels faster than a frozen old page.
    root.innerHTML = skeleton();
    window.scrollTo(0, 0);
  }
  root.classList.toggle('revalidating', Boolean(cached)); // no fade replay when refreshing a cached page

  try {
    const html = await view.render(ctx);
    if (id !== renderId) return; // user navigated away meanwhile
    if (view.cache) pageCache.set(path, html);
    if (html !== cached) {
      const scrollY = window.scrollY;
      root.innerHTML = html;
      window.scrollTo(0, cached ? scrollY : 0);
      view.bind?.(root, ctx);
    }
    if (viewName === 'home') prefetchTabs();
    if (viewName === 'splash') {
      setTimeout(() => id === renderId && navigate(state.token ? '#/home' : '#/login'), 1400);
    }
  } catch (error) {
    if (id !== renderId || cached) return;
    root.innerHTML = errorPage(esc(error.message));
    $('#retry').onclick = () => render();
  }
}

/** After the home page loads, warm the cache of the main tabs so their first visit is instant. */
let prefetched = false;
function prefetchTabs() {
  if (prefetched) return;
  prefetched = true;
  const warm = async () => {
    for (const name of ['ach', 'gaps', 'plan', 'account']) {
      const view = views[name];
      if (!view?.cache || pageCache.has(name)) continue;
      try {
        pageCache.set(name, await view.render({ arg: undefined }));
      } catch {
        /* prefetch is best effort */
      }
    }
  };
  setTimeout(warm, 300);
}

/** Starts routing and global link handling. */
export function startRouter() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-go]');
    if (link) {
      event.preventDefault();
      return navigate(link.dataset.go);
    }
    const back = event.target.closest('[data-back]');
    if (back) {
      event.preventDefault();
      return history.length > 1 ? history.back() : navigate(back.dataset.back || '#/home');
    }
  });
  document.addEventListener('keydown', (event) => event.key === 'Escape' && closeSheet());
  window.addEventListener('hashchange', () => render(true));
  render();
}
