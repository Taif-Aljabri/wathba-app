import { onWrite } from './api.js';

/** Last rendered HTML per route; shown instantly on navigation, then refreshed. */
export const pageCache = new Map();
export const clearPageCache = () => pageCache.clear();

onWrite(clearPageCache); // any change makes cached pages stale
