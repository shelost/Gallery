import page from '$lib/audit/page.html?raw';
import studio from '$lib/audit/studio.html?raw';
import creator from '$lib/audit/creator.html?raw';
import { pinAssets } from './audit-assets.js';

/* The /slides/internal pages, with their scripts and styles pinned to their content hashes so the browser keeps them. */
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

/*
 * The creators' sign-in at /slides: the same form under the public Slides by Stan Labs logo (static/brand), never the
 * team's. It posts to the page it was shown on.
 */
/* Signed out at /slides once creator passwords are off: each creator opens their own link instead. */
export const creatorLinkPage = () => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><title>Slides</title>
<style>
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; background: #fff; color: #1a1c1f; font: 14px/1.5 Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif; letter-spacing: -.006em; }
  main { display: grid; gap: 8px; width: min(300px, calc(100vw - 48px)); }
  .mark { display: block; width: 138px; height: auto; margin: 0 0 14px -6px; }
  h1 { margin: 0; font-size: 16px; font-weight: 600; }
  p { margin: 0; color: #52525b; }
</style></head>
<body><main><img class="mark" src="/brand/slides.web.svg" alt="Slides" width="138" height="90"><h1>Open your personal link</h1><p>Your page opens from the link you were sent. Tap it again to come back here.</p></main></body></html>`;

export const creatorLogin = (error) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow"><title>Slides</title>
<style>
  html { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; background: #fff; color: #1a1c1f; font: 14px/1.5 Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif; letter-spacing: -.006em; }
  form { display: grid; gap: 10px; width: min(300px, calc(100vw - 48px)); }
  .mark { display: block; width: 138px; height: auto; margin: 0 0 14px -6px; }
  h1 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  input, button { font: inherit; border-radius: 10px; padding: 10px 14px; }
  input { font-size: 16px; border: 1px solid #e4e4e7; outline: none; transition: border-color .14s, box-shadow .14s; }
  input:focus { border-color: #5a4ee0; box-shadow: 0 0 0 3px rgba(132,121,255,.18); }
  button { border: 0; background: #1a1c1f; color: #fff; font-weight: 500; cursor: pointer; transition: transform .12s; }
  button:active { transform: scale(.97); }
  button:focus-visible { outline: none; box-shadow: 0 0 0 2px #fff, 0 0 0 4px #5a4ee0; }
  p { margin: 0; color: #c4352b; font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { input, button { transition: none; } button:active { transform: none; } }
</style></head>
<body><form method="post"><img class="mark" src="/brand/slides.web.svg" alt="Slides" width="138" height="90"><h1>Sign in to Slides</h1><input type="password" name="password" placeholder="Password" aria-label="Password" autocomplete="current-password" autofocus required><button>Open</button>${error ? `<p role="alert">${error}</p>` : ''}</form></body></html>`;
