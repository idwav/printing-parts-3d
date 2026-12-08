# Printing Parts 3D

Website for Printing Parts 3D.

## Pages

- `index.html` - homepage
- `about.html` - company and engineering approach
- `technologies.html` - FDM, MSLA, and laser services
- `process.html` - project workflow
- `materials.html` - printing material families
- `contact.html` - project intake and contact form

## Local preview

```sh
npm run dev
```

Then open `http://localhost:3000`. This serves the built site in `dist`, so run it again after editing a page.

## English pages

The Hebrew pages are the source. `npm run build` also writes an English copy of each public page to `dist/en/`, with the English title and description from `scripts/build.mjs` and hreflang links between the two languages. The page text is translated in the browser (`inner.js`, or the script in `index.html`), so new Hebrew copy needs an English entry there. The language menu moves between `/page` and `/en/page`.

## Wix Headless

The project enquiry form is submitted through a Cloudflare Pages Function and stored in Wix Forms. See [WIX_HEADLESS_SETUP.md](WIX_HEADLESS_SETUP.md) for the required Wix form, credentials, and Cloudflare environment variables.

Run `npm run dev:cloudflare` to preview the site with the form function on `http://localhost:8788`.
