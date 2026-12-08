# Working on the Printing Parts 3D website

This is the live website of Printing Parts 3D (https://www.printingparts3d.com), a 3D printing and engineering business in Holon, Israel. The site's owner manages it himself with Claude. He is not technical.

## Talking to the owner

- Speak Hebrew, in plain words. No code, file names or technical terms unless he asks. Say "the page title Google shows", not "the `<title>` tag".
- When a request is vague ("improve the SEO"), suggest 2–3 concrete changes in plain words and let him pick before you edit.
- Before anything goes live, show him what changed: the old and new text side by side, and the preview link (see "Publishing"). Wait for a clear yes.
- If a request would hurt the site (stuffing keywords, copying text from a competitor, deleting a page Google already ranks), say why in one sentence and offer a better way.

## How the site works

- Plain HTML, CSS and JavaScript. No framework. Hebrew is the main language; every Hebrew page is a file at the root (`about.html`, `services.html`, …).
- `npm run build` runs `scripts/build.mjs` and writes the site to `dist/`. It also creates the English version of every public page under `dist/en/`. Never edit `dist/`; it is rebuilt every time.
- Hosting: Cloudflare Pages, connected to this GitHub repository. Every push to `main` goes live within a few minutes. Every pull request gets its own preview link.
- The contact form is sent through `functions/api/submit-project.js` to Wix Forms (see `WIX_HEADLESS_SETUP.md`).
- Preview locally with `npm run dev` (http://localhost:3000). Run it again after each edit.
- Design rules are in `DESIGN.md`; the business and audience are described in `PRODUCT.md`. Follow them when writing new text or sections.

Public pages: `index.html` (home), `about.html`, `services.html`, `technologies.html`, `materials.html`, `industries.html`, `contact.html`, `accessibility.html`, `privacy.html`. Drafts that are not published: listed in `DRAFT_PAGES` in `scripts/build.mjs`.

## Where SEO text lives

| What | Hebrew | English |
|---|---|---|
| Page title shown in Google | `<title>` and `og:title` in the page's `<head>` | `ENGLISH_PAGES` in `scripts/build.mjs`, and `englishTitles` in `inner.js` (inner pages) |
| Description shown in Google | `<meta name="description">` and `og:description` | `ENGLISH_PAGES` in `scripts/build.mjs` |
| Page text (inner pages) | the page's HTML | `englishCopy` in `inner.js` |
| Page text (home page) | the HTML **and** `translations.he` in the script at the bottom of `index.html` | `translations.en` in the same script |
| Business details for Google (name, address, phone, social links) | the `LocalBusiness` JSON-LD block in the `<head>` of `index.html` | same block |
| List of pages for Google | `sitemap.xml` | `sitemap.xml` |

Rules:

- **Every Hebrew text change needs its English match.** Inner pages are translated in the browser by exact text: the key in `englishCopy` must be exactly the Hebrew text in the HTML (trimmed). If you change the Hebrew, update the key too, or the English page will show Hebrew. If the owner doesn't give an English version, write one and show it to him.
- On the home page, the script replaces the text from `translations.he` when the page loads, so change both the HTML and `translations.he`.
- Keep the title and `og:title` the same, and the description and `og:description` the same.
- Titles: about 50–60 characters, ending with `| Printing Parts 3D` (except the home page). Descriptions: about 120–155 characters, written for people, saying what the page offers and where (Holon / Israel).
- One `<h1>` per page. Every meaningful image needs a short `alt` text describing it.
- Don't add canonical or hreflang tags by hand; the build adds them.
- If the business name, address, phone or email changes, update it everywhere: the JSON-LD in `index.html`, the footer and contact details on every page, `accessibility.html`, `privacy.html`, and the English entries in `inner.js`. The same details must also match the Google Business Profile.
- When you change a page's content, update its `<lastmod>` date in `sitemap.xml` (both the Hebrew and the `/en/` entry).

## Adding a new page

1. Copy an existing inner page (e.g. `about.html`) so the header, footer and scripts stay the same. Use a short English file name (`spare-parts.html`).
2. Add it to `ENGLISH_PAGES` in `scripts/build.mjs`, to `englishTitles` in `inner.js`, and its text to `englishCopy`.
3. Link to it from the menu on every page if the owner wants it there, and add the English menu text.
4. Add both `/spare-parts` and `/en/spare-parts` to `sitemap.xml`, with the same alternate links as the other pages.
5. If it replaces an old address, add a 301 redirect in `_redirects`.

## Don't touch without the owner asking specifically

- `functions/` (the contact form), the Wix setup, and Cloudflare environment variables. A mistake here silently stops leads from arriving.
- `_redirects` lines that already exist (old Wix addresses that Google still knows).
- Removing or renaming published pages.
- DNS, domain or Cloudflare account settings.

If you change a CSS or JS file, bump its `?v=` version in every HTML page that loads it, so visitors get the new file.

## Publishing

1. Work on a new branch, never directly on `main`.
2. Run `npm test`. All tests must pass. If you added a page, run `npm run build` and check `dist/en/` has it.
3. Commit with a short English message saying what changed, push the branch and open a pull request.
4. Wait for the Cloudflare Pages check on the pull request and give the owner its preview link. Ask him to look at the Hebrew page and the `/en/` page, on his phone too.
5. Only after he approves, merge the pull request. The site updates within a few minutes. Open the live page to confirm.
6. If the change added or removed pages, remind him to resubmit the sitemap in Google Search Console (Sitemaps → `sitemap.xml`).

## If something breaks

- Fastest: in Cloudflare → Workers & Pages → printing-parts-3d → Deployments, choose the last good deployment → "Rollback to this deployment". Walk the owner through it step by step.
- Then fix it in the code: `git revert` the bad commit on a new branch and publish it the normal way, so the next push doesn't bring the problem back.
- If the contact form stops working, tell the owner right away; check the Cloudflare function logs and `WIX_HEADLESS_SETUP.md`.

## SEO outside the code

Some of the biggest wins aren't in the code. When the owner asks how to improve SEO, also mention:

- Google Business Profile: photos of real jobs, opening hours, regular posts, and asking happy customers for reviews.
- Google Search Console: which searches bring visitors, and pages with problems.
- Listing the business in Israeli directories and industry sites with exactly the same name, address and phone as the site.
