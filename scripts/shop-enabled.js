// Whether the shop is switched on: SHOP_ENABLED is "true" in wrangler.jsonc,
// or the build was run with --with-shop for local testing (npm run dev:shop).
const wranglerVar = require('./wrangler-var.js');

module.exports = function shopEnabled() {
  if (process.argv.includes('--with-shop')) return true;
  return wranglerVar('SHOP_ENABLED') === 'true';
};
