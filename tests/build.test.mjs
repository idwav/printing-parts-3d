import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const ORIGIN = 'https://www.printingparts3d.com';
const PAGES = ['index', 'about', 'services', 'technologies', 'materials', 'industries', 'contact', 'accessibility', 'privacy'];
const cleanPath = (page) => (page === 'index' ? '/' : `/${page}`);

execFileSync(process.execPath, ['scripts/build.mjs']);
const read = (path) => readFileSync(`dist/${path}`, 'utf8');

test('publishes an English copy of every page with English metadata', () => {
  for (const page of PAGES) {
    const html = read(`en/${page}.html`);
    assert.match(html, /<html lang="en" dir="ltr">/, page);
    assert.match(html, new RegExp(`<link rel="canonical" href="${ORIGIN}/en${cleanPath(page)}">`), page);
    const head = html.slice(0, html.indexOf('</head>'));
    const title = head.match(/<title>([^<]*)<\/title>/)[1];
    const description = head.match(/<meta name="description" content="([^"]*)">/)[1];
    assert.doesNotMatch(`${title} ${description}`, /[֐-׿]/, `${page} head is still Hebrew`);
  }
});

test('links each Hebrew and English page to the other with hreflang', () => {
  for (const page of PAGES) {
    for (const file of [`${page}.html`, `en/${page}.html`]) {
      const html = read(file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="he" href="${ORIGIN}${cleanPath(page)}">`), file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${ORIGIN}/en${cleanPath(page)}">`), file);
      assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${ORIGIN}${cleanPath(page)}">`), file);
    }
  }
});

test('English pages load assets from the site root and link to English pages', () => {
  for (const page of PAGES) {
    const html = read(`en/${page}.html`);
    const relative = [...html.matchAll(/\b(?:src|href|poster)="(?![a-z]+:|\/|#)([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(relative.filter((url) => !/\.html(?:[?#]|$)/.test(url)), [], page);
  }
});

test('leaves draft pages out of the published site', () => {
  for (const draft of ['hero-framed', 'hero-fullwidth', 'ipad-preview', 'iphone-17-preview', 'process']) {
    assert.equal(existsSync(`dist/${draft}.html`), false, draft);
  }
});

test('describes the business with valid structured data on both homepages', () => {
  for (const file of ['index.html', 'en/index.html']) {
    const json = read(file).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    const data = JSON.parse(json);
    assert.equal(data['@type'], 'LocalBusiness');
    assert.equal(data.address.addressLocality, 'Holon');
  }
});

test('lists both languages in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const page of PAGES) {
    assert.ok(sitemap.includes(`<loc>${ORIGIN}${cleanPath(page)}</loc>`), page);
    assert.ok(sitemap.includes(`<loc>${ORIGIN}/en${cleanPath(page)}</loc>`), page);
  }
});
