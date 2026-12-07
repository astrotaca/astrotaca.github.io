// The Google Analytics 4 measurement ID: GA_MEASUREMENT_ID in wrangler.jsonc, or
// --analytics-id=G-... for a local test build. Empty means no cookie banner, no
// Cookie settings link and no Google Analytics anywhere on the site.
const wranglerVar = require('./wrangler-var.js');

module.exports = function analyticsId() {
  const flag = process.argv.find(arg => arg.startsWith('--analytics-id='));
  const id = (flag ? flag.slice('--analytics-id='.length) : wranglerVar('GA_MEASUREMENT_ID')).trim();
  if (id && !/^G-[A-Z0-9]{4,16}$/.test(id)) {
    throw new Error(`GA_MEASUREMENT_ID should look like G-XXXXXXXXXX, not "${id}".`);
  }
  return id;
};
