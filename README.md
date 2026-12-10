# AstroTaca

My astrophotography website, with my image gallery, some guides I've written, and the motorized flat panel I'm building. It's live at [astrotaca.com](https://astrotaca.com).

## How it's built

It's a static site (plain HTML, CSS and JavaScript, no framework). A small Node script, `build.js`, generates the pages so I'm not pasting the header, footer and gallery cards into every file by hand.

The content lives in two data files:

- `gallery-data.js` for the images and their acquisition details
- `guides-data.js` for the guides

The build reads those and writes out the home page cards, the gallery and guides pages, and each individual gallery and guide page. It also puts the shared header and footer on every page and fills in the per-page meta tags (title, canonical link, social preview image).

Deployed from GitHub to Cloudflare Workers + Static Assets. Cloudflare handles hosting, DNS, HTTPS, caching and the existing domain security rules.

## Running it locally

```
node build.js      # generate the pages
npx serve .        # preview locally
```

Rebuild after changing a data file, a page template, `site-header.html` or `site-footer.html`. CSS and image changes don't need a rebuild.

## Adding a guide

Add an entry to `guides-data.js` with an `id`, `title`, `category` (`basics` or `advanced`), `updated` date (`YYYY-MM-DD`, shown as "Updated November 2026"), `shortDescription`, a 900 px wide card image in `guides/previews/` and a 1920 × 1080 header image in `guides/`. The build creates `guides/<id>.html` on its own and fills in the title, description, links and sitemap entry.

The text goes in `fullContent` as a list of blocks:

- `heading` (also listed in the "On this page" contents) and `subheading`
- `paragraph`, and `note` for a highlighted tip
- `list` for bullet points and `steps` for a numbered list
- `figure` for an image with a caption (`src`, `alt`, `caption`)
- `compare` for two figures side by side, such as before and after
- `code` for a code or terminal example

Text can contain simple HTML such as `<strong>` and links.

## Cloudflare deployment

`npm ci` installs the pinned Wrangler version. `npm run build` regenerates the pages and packages public files into `dist/`. Only that directory is deployed; source data, build tools, repository metadata and local files are excluded.

- Worker: `astrotaca-website`, on the Workers Free plan.
- Production branch: `master`, connected through Cloudflare Workers Builds.
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy`.
- Root directory: repository root.
- `npm run dev` previews the same routing locally; `node check-deployment.js http://127.0.0.1:8787` checks the preview. Pass a deployment URL to check it remotely.

`wrangler.jsonc` serves extensionless URLs without trailing slashes and uses the existing `404.html` with a real 404 status. A small Worker script (`worker/`) handles only `/api/*` for the shop; every other request is served as a static asset without running it. There is no database. Form submissions continue to use Formspree. Static requests and storage are free; Workers Builds has a free monthly build allowance. Keep paid features disabled unless explicitly needed.

The `astrotaca.com` custom domain is declared in `wrangler.jsonc`. A proxied `www` CNAME points to `astrotaca.com`, and the Cloudflare rule `Redirect www to astrotaca.com` sends HTTPS visitors to the apex with a 301 while preserving paths and query strings. Always Use HTTPS handles HTTP requests. Public `workers.dev` and version preview URLs are disabled after migration so visitors use the protected domain. Preview builds are disabled; use the local preview for development.

Preserve the domain's scanner-blocking rule, managed protection, and AI crawler policies when changing hosting. `robots.txt` continues to allow crawlers. Cloudflare manages the custom domain certificate; serving the website no longer depends on a GitHub Pages origin certificate.

GitHub Pages is unpublished. Its source is set to GitHub Actions, with no Pages deployment workflow, to prevent automatic branch publishing. Setting the branch to None alone reactivated Pages on the next push for this user-site repository. Pushing to `master` still triggers Cloudflare Workers Builds automatically; GitHub remains the source repository.

If a hosting release breaks routes or assets, first use the Worker's deployment rollback. Returning hosting to GitHub Pages requires re-enabling Pages for `master` at `/`, configuring `astrotaca.com`, and provisioning and verifying its origin certificate before switching traffic. The repository's `CNAME` file is retained for that purpose and is not deployed to Cloudflare. The former DNS configuration used four proxied apex A records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a proxied `www` CNAME to `astrotaca.github.io`; the Worker's custom domain must be removed before restoring those apex records. Keep Full (strict) TLS and the security rules enabled. Do not alter email DNS records.

## Shop

The shop is switched off until launch: with `SHOP_ENABLED` set to `"false"` in `wrangler.jsonc`, the build leaves `/shop`, `/order-complete` and `/terms` out of the deploy and the shop API stays closed. Use `npm run dev:shop` to work on it locally.

`/shop` sells products set up in Stripe. Stripe holds the products, prices, stock and orders, and its hosted checkout handles payment. Keys are kept in Cloudflare secrets and a gitignored `.dev.vars`, never in the repository; a pre-commit hook (`npm run setup-hooks`) and the build both refuse to continue if a key shows up in tracked files. Setup, adding products and opening the shop are covered in [SHOP.md](SHOP.md).

## Privacy, cookies and Google Analytics

`privacy.html` (`/privacy`, linked in every footer and next to both forms) is the privacy policy. Sections marked `data-shop-only` or `data-analytics-only` stay in the file but are hidden while that switch is off, and `data-analytics-off` the other way round. Its retention periods are promises: keep to them (delete old messages, set Google Analytics to 2 months), and update the page and its date when anything changes.

Google Analytics is off while `GA_MEASUREMENT_ID` in `wrangler.jsonc` is empty: no cookie banner, no Cookie settings link, and the site sets no cookies. To turn it on:

1. In Google Analytics, create a GA4 property and a web data stream for astrotaca.com, and copy its measurement ID (`G-...`). Don't paste Google's tag into any page: `consent.js` adds it after the visitor accepts.
2. Under Admin, set data retention to 2 months, leave Google signals off, turn off all data sharing settings and granular location and device data, and check that the data processing terms are accepted under Account details.
3. Put the ID in `GA_MEASUREMENT_ID` and push. Every page then gets the banner (`consent.js`) and the footer gets Cookie settings.

The banner loads nothing from Google until the visitor clicks Accept. Accept and Reject look the same, the choice is kept for six months, and Cookie settings reopens it; rejecting deletes the `_ga` cookies. If the banner text, the purposes or the companies change, raise `VERSION` in `consent.js` so everyone is asked again, and update the privacy page. `check-deployment.js` fails if any page loads Google Analytics directly. To try the banner locally with a made-up ID, run `node build-cloudflare.js --analytics-id=G-TEST12345`, then `npm run build` again before committing.

## Structure

```
build.js                         build script
gallery-data.js, guides-data.js  content for the gallery and guides
site-header.html, site-footer.html  shared header and footer, added at build time
site-nav.js, gallery-filter.js   runtime behavior (phone menu, theme, filtering)
consent.js                       cookie banner, only deployed while GA_MEASUREMENT_ID is set
privacy.html                     privacy policy (/privacy)
flatpanel.html, flatpanel.css    flat panel page (/flatpanel)
products/                        shop-style category grids (/products/...)
support.html                     support and documentation (/support)
shop.html, shop.js, shop.css     shop page and cart
worker/                          shop API (Cloudflare Worker, /api/* only)
scripts/check-secrets.js         blocks commits and builds that contain keys
test/                            shop API tests (npm test)
styles.css                       styles
*.html                           pages, written by the build
gallery/, guides/                individual image and guide pages
images/, brand/                  assets
manuals/                         manual and quick start PDFs (/manuals/...)
```

The data files are the source of truth, so I edit those and rebuild instead of editing the generated HTML directly.

## Brand assets

`brand/v1/` contains the production website assets from [AT-Brand-Kit](https://github.com/astrotaca/AT-Brand-Kit), revision `706c73d9991e14867d511f7aefb991daad9192ef`. The header and footer use a horizontal version of the logo (`astrotaca-horizontal-white.svg` in dark mode, `astrotaca-horizontal-charcoal.svg` in light mode), made from the same mark and outlined lettering as the stacked logos, so they need no extra font. CSS switches the two with the saved theme.

The root page templates use the branded social card; gallery and guide detail pages keep their own image previews. The root favicon files are fallbacks for browsers that request them automatically.

The `/brand/v1/` paths version the brand assets. `styles.css`, `site-nav.js` and `gallery-filter.js` get a `?v=site-v6` query from `build.js` so cached files stay in step with the page markup. Use a new version when you replace them.

Light-mode overrides live at the end of `styles.css`: a white header and footer, off-white page, blue navigation and focus states, subtle card shadows and contrasting form borders.

## Navigation

Every page has the same sticky header, a dark bar in three columns: the logo on the left, the links in the middle (Home, Products, Flat Panel, Support & Docs, Guides, Gallery and Contact) and the theme switch and one small button on the right. The logo also links home, but not everyone knows that, so Home is a link of its own. Seven links are few enough to take in at a glance. The button is "Get updates" before launch and becomes "Shop" once the shop is switched on. The current page gets a blue line along the bottom of the header, like a tab.

Products is a dropdown, like the category menu on astronomy shops: Motorized Flat Panels and Accessories, each a grid of listings under `/products/`. On a computer it opens when the mouse moves over it, and also on click, Enter or Space, so it works with a keyboard and on touch screens; Escape, clicking elsewhere or tabbing away closes it. In the phone menu it opens in place. Its button has `data-match="/products /shop"`, so Products stays marked on those pages. Add new categories to the dropdown in `site-header.html`. Flat Panel comes right after it and goes straight to the product's own page.

There's no About page. Other astronomy hardware makers don't have one, and a page about one person makes the business look smaller than it is. Contact says "AstroTaca is based in Norway." instead. `/about` redirects there. Norway stays on the site on purpose: buyers need to know where orders ship from, because EU buyers may pay import VAT on parcels from Norway.
Below 1100px (where the seven links stop fitting) the links move into a menu that opens under the header. The button is labelled "Menu" in words, the open menu disables the page behind it, Escape closes it and returns focus to the button. The phone menu also has the updates (or Shop) button and a direct link to the software and manuals.

The footer only has what the header doesn't: one line about the products ("Astrophotography hardware, designed and assembled in Norway."), the email address (support@astrotaca.com), the community links (Discord, YouTube, AstroBin, GitHub), the privacy policy, the terms of sale once the shop is on, and Cookie settings while Google Analytics is on. It doesn't repeat the header's links.

The header and footer live in `site-header.html` and `site-footer.html`. Elements marked `data-shop-only` are removed while the shop is off and `data-shop-off` ones once it's on (`SHOP_ENABLED` in `wrangler.jsonc`, or `npm run dev:shop`), so no link points at a page that isn't deployed. `data-analytics-only` elements are removed while `GA_MEASUREMENT_ID` is empty. `scripts/shop-enabled.js` and `scripts/analytics-id.js` hold those checks for both `build.js` and `build-cloudflare.js`. The build fails if a page ends up without exactly one header and one footer.

Image and guide filters are native buttons with `aria-pressed` state. Tab moves between them; Enter or Space selects a category.

## Homepage

`index.html` and `home.css` arrange Home: the flat panel (heading, one sentence, the buttons and the render), four short facts about it, then two featured guides, using the same cards as Guides. The images are one click away in Gallery. `buildIndex` in `build.js` picks the guides by ID and fails the build if one is missing from `guides-data.js`.

## Products pages

`products/flat-panels.html` (Motorized Flat Panels) and `products/accessories.html` (Accessories) are shop-style category pages: listings as cards in a grid (`.product-grid`, `.product-card`), each with a picture, name, one line and a status dot. Until the shop opens, Motorized Flat Panels shows one "In development" card that links to the flat panel page, and Accessories says what will be listed there. At launch, each telescope gets its own listing in the Motorized Flat Panels grid, the same way other astronomy shops list one panel per telescope. Don't name the telescopes a panel fits anywhere else on the site. Software is free and not something you shop for, so it stays off these pages. `/products` has no page of its own and redirects (302) to Motorized Flat Panels.

The pages in `products/` use absolute paths (`/styles.css`, `/site-nav.js`) because they sit one folder down.

## Flat panel page

`flatpanel.html` and `flatpanel.css` follow the layout astronomy shops use for a product: the render on the left and the name, status, one sentence, three highlights and the "Get availability updates" and "Will it fit?" buttons on the right, so all of that is on screen without scrolling. Under it come Features (a bullet list), Specifications (a table) and Get availability updates (`#panel-interest`). Keep it to what a buyer compares: setup steps belong on Support & Docs. Fill in the sizes, dew shield range and weight in the specifications when the final panel is done.

In Get availability updates the form comes straight after the heading on a phone, so the email field is on screen as soon as someone taps the button; on a computer it sits on the right. The measuring steps (`#fit`) are folded into "Will it fit? How to measure the dew shield" (a `<details>`), and the "Will it fit?" and "how to measure" links open it. The button and the form both say "Get availability updates", so the promise is the same everywhere.
Edit the copy in `flatpanel.html` and its styles in `flatpanel.css`, then run the build to refresh the shared header and footer. Keep implementation details and private repository links out of published content.

The flat panel page and the home page use design renders supplied by the owner (December 2026 set), in `images/flatpanel/`:

- `panel-on-refractor-side.jpg` and `panel-on-refractor.jpg` (4:3): home page, Motorized Flat Panels and shop.
- `panel-on-refractor-wide.jpg`, `panel-open.jpg`, `panel-light-on.jpg`, `panel-opening-limit.jpg` and `panel-ports.jpg` (16:10, 1500 × 938): the flat panel page gallery, with 320 × 200 copies in `thumbs/`. Keep every gallery render 16:10 so the main image doesn't change height when a thumbnail is clicked.
- `measure-dew-shield.jpg` (1200 × 750): "How to measure the dew shield".
- `flat-panel-og.jpg` (1200 × 630): the flat panel page's link preview image.

Replace a render under the same file name so links to it keep working. Save renders without metadata. The panel remains in development and is not available to order.

## Support & Docs page

`support.html` (`/support`, "Support & Docs" in the header) is for anyone who has a panel, so it's in the header and the downloads are the first thing on it. Like the downloads page on other astronomy shops, each product gets a panel (`#download`) listing its software, quick start, manual and firmware, with what it works with, what it needs and the support email beside it. Under that come the setup steps (`#setup`) and how to get help (`#help`): email, the contact form or Discord. Add a panel for each new product. The manual and quick start PDFs are served from the site (`manuals/`, copied in by `build-cloudflare.js`), so they open in one click without a GitHub page in between. Their source is the public [AT-Downloads](https://github.com/astrotaca/AT-Downloads) repository: when a manual changes there, copy the new PDF into `manuals/` with the same file name. Software and firmware stay in AT-Downloads.

`_redirects` sends old URLs to their new pages: `/about` to `/contact` and `/software` to `/support` (permanent, 301), and `/products` to `/products/flat-panels` (temporary, 302). Cloudflare reads it from `dist/`, and `build-cloudflare.js` copies it there. Add a line to it whenever a page moves.
## Guide images

Every guide image is 1920 × 1080 with a 16px white split line that leans 16px from top to bottom (x 933 to 948 at the top, 917 to 932 at the bottom) and a soft light spill on its left. `guides/previews/` has the same image at 900 × 506 for the cards. Keep new guide images in the same style.

## Design rules

These came out of an audit of every page in both themes and a comparison with other astronomy shops. Keep them when adding pages or styles:

- Everything lines up with the header. `.container` and the header use the same side padding (`--gutter`: 4rem, 2rem below 1250px, 1rem below 769px), so no page gets its own width or padding.
- Page titles are left-aligned, with an optional `.lead` line under them.
- One accent colour. Headings use `--heading-color`; blue is only for links, buttons and the current page.
- Buttons and labels are in sentence case ("Send message", "Wide field"). The main action is a filled `.btn-link`; secondary actions ("View full resolution", "Back to gallery") use `.btn-link.btn-secondary`.
- Pages with a form put it in a main column and a `.side-card` on the right (Contact), which stacks under the main column below 900px.
- Long pages get an "On this page" list (`.guide-toc` and `guide-toc.js`, used by the guides). It shows from 1280px and stops above the footer.

- Text contrast is at least 4.5:1 (3:1 for large headings) in both themes. In dark mode the brand blue `--accent-color` is too dark for text, so links use `--accent-text` and the brand blue stays on buttons, borders and underlines. Grey text uses `--gray-text`.
- The base font size is 16px. Small print (captions, form notes) stays at 0.85rem or larger.
- Long text stops at about 75 characters a line (`max-width: 65ch`).
- Links inside sentences are underlined, so they don't rely on colour alone. Links with a class (buttons, cards, header, footer) keep their own style.
- Headings go in order: one h1 per page, then h2, then h3. Card titles are h2 on Gallery and Guides (right under the h1) and h3 on Home (under a section h2).
- A card's image is decorative (`alt=""`) when the card's title follows it, so screen readers don't read the title twice. Gallery images keep their descriptions.
- Pages don't fade in on load.

## Writing style

Product, support, shop and contact pages speak as AstroTaca, the business, not as one person: no "I", "me" or "my", no maker story and no About page. Use plain sentences that need no subject ("Leave your email and telescope model to hear when..."). Guides and gallery notes can stay in first person, since they're written by the person who took the images. Write in plain sentences with real numbers and details. No em dashes, no three-word slogans like "Close. Illuminate. Capture.", and no filler words such as "seamless", "effortless" or "elevate". Write what a buyer compares (what it does, what it works with, sizes) and leave out lines other shops wouldn't have, such as "tested on my own setup" or "I answer every message myself".

## License

The code (build script, styles, JavaScript, page markup) is licensed under the [MIT License](LICENSE).

The photographs and other images in `images/`, `guides/` and `avatar/` are **not** covered by that license. They are © taca, all rights reserved. If you'd like to use one, [get in touch](https://astrotaca.com/contact).

The AstroTaca marks in `brand/` and the root favicon and touch-icon files are also excluded from the code's MIT license; all rights reserved.
