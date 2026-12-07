// Whether the shop is switched on: SHOP_ENABLED is "true" in wrangler.jsonc,
// or the build was run with --with-shop for local testing (npm run dev:shop).
const fs = require('fs');
const path = require('path');

module.exports = function shopEnabled() {
  if (process.argv.includes('--with-shop')) return true;
  // Drop whole-line // comments so a commented-out value doesn't count.
  const config = fs.readFileSync(path.join(__dirname, '..', 'wrangler.jsonc'), 'utf8')
    .split(/\r?\n/).filter(line => !/^\s*\/\//.test(line)).join('\n');
  const match = config.match(/"SHOP_ENABLED"\s*:\s*"([^"]*)"/);
  return Boolean(match && match[1] === 'true');
};
