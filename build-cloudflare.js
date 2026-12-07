// Package only public website files; never deploy the repository root.
const fs = require('fs');
const path = require('path');

require('./build.js');

const root = __dirname;
const output = path.join(root, 'dist');
if (fs.existsSync(output) && fs.lstatSync(output).isSymbolicLink()) {
  throw new Error('Refusing to replace a linked dist directory.');
}
// Empty dist/ rather than deleting it: on Windows a running `wrangler dev` keeps the folder
// open, and deleting the folder itself would fail.
fs.mkdirSync(output, { recursive: true });
for (const entry of fs.readdirSync(output)) {
  fs.rmSync(path.join(output, entry), { recursive: true, force: true });
}

// The shop is only deployed when SHOP_ENABLED is "true" in wrangler.jsonc, or with --with-shop for local testing.
const shopEnabled = require('./scripts/shop-enabled.js');
const shopFiles = ['shop.html', 'order-complete.html', 'terms.html', 'shop.css', 'shop.js'];
const withShop = shopEnabled();
// consent.js (the cookie banner) is only deployed when a Google Analytics ID is set in wrangler.jsonc.
const withAnalytics = Boolean(require('./scripts/analytics-id.js')());

const publicFiles = [
  'index.html', 'gallery.html', 'guides.html', 'flatpanel.html',
  'products/flat-panels.html', 'products/accessories.html', 'support.html', 'contact.html', 'privacy.html', '404.html',
  ...(withShop ? shopFiles : []),
  ...(withAnalytics ? ['consent.js'] : []),
  'styles.css', 'home.css', 'flatpanel.css',
  'site-nav.js', 'gallery-filter.js', 'guide-toc.js',
  'favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png',
  'apple-touch-icon.png', 'robots.txt', 'sitemap.xml',
  // Redirects for URLs that moved, such as /about to /contact.
  '_redirects'
];
const assetExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg', '.ico', '.webmanifest']);

function collect(directory, extensions) {
  for (const entry of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
    const relative = path.join(directory, entry.name);
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) collect(relative, extensions);
    else if (extensions.has(path.extname(entry.name).toLowerCase())) publicFiles.push(relative);
  }
}
for (const directory of ['images', 'avatar', 'brand']) collect(directory, assetExtensions);
for (const directory of ['gallery', 'guides']) collect(directory, new Set(['.html', ...assetExtensions]));
// Manuals are served from the site itself so a visitor opens the PDF in one click.
collect('manuals', new Set(['.pdf']));

for (const file of publicFiles) {
  const source = path.join(root, file);
  if (fs.statSync(source).size > 25 * 1024 * 1024) {
    throw new Error(`${file} exceeds Cloudflare's 25 MiB asset limit.`);
  }
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}
console.log(`Packaged ${publicFiles.length} public files into dist/ for Cloudflare.`);
console.log(withShop
  ? 'Shop pages included (/shop, /order-complete, /terms).'
  : 'Shop is switched off: /shop, /order-complete and /terms are not deployed (SHOP_ENABLED in wrangler.jsonc).');
