import page from '$lib/audit/page.html?raw';
import studio from '$lib/audit/studio.html?raw';
import creator from '$lib/audit/creator.html?raw';
import { pinAssets } from './audit-assets.js';

/* The /carousel pages, with their scripts and styles pinned to their content hashes so the browser keeps them. */
export const APP = pinAssets(page);
/* The Studio alone, for a visitor without the password: no sidebar, none of the audit's scripts. */
export const STUDIO = pinAssets(studio);
/* A creator's own page (creator-pages.js): their carousels and what's new, none of the site's other scripts. */
export const CREATOR = pinAssets(creator);

export const HTML = { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'private, no-store' };

/* The password form. It posts to the page it was shown on, so signing in lands there. */
export const login = (error) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow"><title>Slides</title>
<style>
  html { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; background: #fff; color: #111; font: 14px/1.5 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; }
  form { display: grid; gap: 10px; width: min(300px, calc(100vw - 48px)); }
  h1 { font-size: 17px; font-weight: 600; margin: 0 0 4px; }
  input, button { font: inherit; border-radius: 10px; padding: 10px 14px; }
  input { font-size: 16px; border: 1px solid #e4e4e4; outline: none; transition: border-color .2s, box-shadow .2s; }
  input:focus { border-color: #111; box-shadow: 0 0 0 3px rgba(17,17,17,.06); }
  button { border: 0; background: #111; color: #fff; font-weight: 500; cursor: pointer; }
  p { margin: 0; color: #c4352b; font-size: 13px; }
</style></head>
<body><form method="post"><h1>Slides</h1><input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required><button>Open</button>${error ? `<p>${error}</p>` : ''}</form></body></html>`;
