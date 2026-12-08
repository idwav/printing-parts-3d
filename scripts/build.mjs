import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const OUTPUT = 'dist';
const ORIGIN = 'https://www.printingparts3d.com';
const ROOT_FILES = new Set(['_redirects', 'robots.txt', 'sitemap.xml', 'favicon.svg', 'apple-touch-icon.png']);
// Design drafts and previews stay in the repo but are not published.
const DRAFT_PAGES = new Set(['hero-framed.html', 'hero-fullwidth.html', 'ipad-preview.html', 'iphone-17-preview.html', 'process.html']);
const isPublicRootFile = (name) => ROOT_FILES.has(name) || (/\.(html|css|js)$/.test(name) && !DRAFT_PAGES.has(name));

// Pages published in English under /en/. The page text is translated in the browser by
// inner.js (or the homepage script); the head carries the English metadata for search engines.
const ENGLISH_PAGES = {
  'index.html': {
    title: 'Printing Parts 3D — Engineering Takes Shape',
    description: 'Printing Parts 3D — design, development and production of 3D-printed parts for industry.',
  },
  'about.html': {
    title: 'About | Printing Parts 3D',
    description: 'Printing Parts 3D connects engineering services with 3D manufacturing, from the initial need to the finished part.',
  },
  'services.html': {
    title: 'Our Services | Printing Parts 3D',
    description: 'Engineering and 3D manufacturing services for every project stage: design, industrial printing, prototypes and short runs.',
  },
  'technologies.html': {
    title: 'Manufacturing Technologies | Printing Parts 3D',
    description: 'Manufacturing technologies matched to the part’s requirements: FDM printing, MSLA printing and laser cutting or engraving.',
  },
  'materials.html': {
    title: 'Capabilities | Printing Parts 3D',
    description: '3D scanning, design, prototype development, 3D printing and a range of engineering materials.',
  },
  'industries.html': {
    title: 'Industries | Printing Parts 3D',
    description: '3D design and manufacturing for medtech, agriculture, food, aerospace, defense, robotics and electronics.',
  },
  'contact.html': {
    title: 'Contact & Project Review | Printing Parts 3D',
    description: 'Send Printing Parts 3D a file, drawing or project description for a fit review and a quote.',
  },
  'accessibility.html': {
    title: 'Accessibility Statement | Printing Parts 3D',
    description: 'The Printing Parts 3D accessibility statement: what we did to make the site accessible and how to contact us about accessibility.',
  },
  'privacy.html': {
    title: 'Privacy Policy | Printing Parts 3D',
    description: 'The Printing Parts 3D privacy policy: what information the enquiry form collects, how it is used and where it is stored.',
  },
};

const cleanPath = (page) => (page === 'index.html' ? '/' : `/${page.replace(/\.html$/, '')}`);
const hebrewUrl = (page) => `${ORIGIN}${cleanPath(page)}`;
const englishUrl = (page) => `${ORIGIN}/en${cleanPath(page)}`;
const escapeAttribute = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function replaceOnce(html, pattern, replacement, page) {
  if (!pattern.test(html)) throw new Error(`${page}: expected ${pattern} in the page head`);
  return html.replace(pattern, replacement);
}

const alternateLinks = (page) => [
  `<link rel="alternate" hreflang="he" href="${hebrewUrl(page)}">`,
  `<link rel="alternate" hreflang="en" href="${englishUrl(page)}">`,
  `<link rel="alternate" hreflang="x-default" href="${hebrewUrl(page)}">`,
].join('\n  ');

const addAlternates = (html, page) =>
  replaceOnce(html, /(<link rel="canonical" href="[^"]*">)/, `$1\n  ${alternateLinks(page)}`, page);

function toEnglish(html, page) {
  const { title, description } = ENGLISH_PAGES[page];
  const text = escapeAttribute(description);
  html = replaceOnce(html, /<html lang="he" dir="rtl">/, '<html lang="en" dir="ltr">', page);
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, page);
  html = replaceOnce(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${text}">`, page);
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${englishUrl(page)}">`, page);
  html = replaceOnce(html, /<meta property="og:locale" content="he_IL">/, '<meta property="og:locale" content="en_US">\n  <meta property="og:locale:alternate" content="he_IL">', page);
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeAttribute(title)}">`, page);
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${text}">`, page);
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${englishUrl(page)}">`, page);
  // Pages live one folder down: point assets, styles and scripts at the site root.
  // Links to other pages stay relative so they resolve to the English pages.
  return html.replace(/\b(src|href|poster)="(?![a-z]+:|\/|#)([^"]+)"/g, (match, attribute, url) =>
    /\.html(?:[?#]|$)/.test(url) ? match : `${attribute}="/${url}"`);
}

rmSync(OUTPUT, { recursive: true, force: true });
mkdirSync(`${OUTPUT}/en`, { recursive: true });
readdirSync('.', { withFileTypes: true })
  .filter((entry) => entry.isFile() && isPublicRootFile(entry.name))
  .forEach((entry) => {
    if (!ENGLISH_PAGES[entry.name]) return cpSync(entry.name, `${OUTPUT}/${entry.name}`);
    const html = addAlternates(readFileSync(entry.name, 'utf8'), entry.name);
    writeFileSync(`${OUTPUT}/${entry.name}`, html);
    writeFileSync(`${OUTPUT}/en/${entry.name}`, toEnglish(html, entry.name));
  });
cpSync('assets', `${OUTPUT}/assets`, { recursive: true });
