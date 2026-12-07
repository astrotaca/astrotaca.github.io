// Reads one public setting from "vars" in wrangler.jsonc, so the build and the Worker share one place for them.
const fs = require('fs');
const path = require('path');

module.exports = function wranglerVar(name) {
  // Drop whole-line // comments so a commented-out value doesn't count.
  const config = fs.readFileSync(path.join(__dirname, '..', 'wrangler.jsonc'), 'utf8')
    .split(/\r?\n/).filter(line => !/^\s*\/\//.test(line)).join('\n');
  const match = config.match(new RegExp(`"${name}"\\s*:\\s*"([^"]*)"`));
  return match ? match[1] : '';
};
