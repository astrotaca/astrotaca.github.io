const fs = require('fs');
const path = require('path');
const vm = require('vm');
const shopEnabled = require('./scripts/shop-enabled.js');
const analyticsId = require('./scripts/analytics-id.js');

const root = __dirname;

function normalize(text) {
  return text.replace(/\r\n/g, '\n');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadData(filename, exportName) {
  const filePath = path.join(root, filename);
  const source = fs.readFileSync(filePath, 'utf8');
  const context = {
    window: { location: { pathname: '/' } },
    document: {
      readyState: 'loading',
      addEventListener: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
      body: {},
    },
    console,
    setTimeout,
    clearTimeout,
  };
  vm.createContext(context);
  new vm.Script(source, { filename }).runInContext(context);
  let value;
  try {
    value = vm.runInContext(exportName, context);
  } catch (error) {
    throw new Error(`Missing ${exportName} in ${filename}`);
  }
  if (value === undefined) {
    throw new Error(`Missing ${exportName} in ${filename}`);
  }
  return value;
}

// Category names as the Gallery filter buttons show them.
const galleryCategoryLabels = { galaxies: 'Galaxies', nebulae: 'Nebulae', widefield: 'Wide field' };
const galleryCategoryLabel = id => galleryCategoryLabels[id] || (id ? id.charAt(0).toUpperCase() + id.slice(1) : '');

function renderGalleryItems(items) {
  return items.map((item, index) => `
        <a href="${escapeHtml(item.link).replace(/\.html$/, '')}" class="gallery-item" data-category="${escapeHtml(item.categories.join(' '))}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} class="gallery-image loaded">
            <div class="gallery-info">
                <h2>${escapeHtml(item.title)}</h2>
                <p>${escapeHtml(item.filters)} · ${escapeHtml(item.duration)} · ${escapeHtml(galleryCategoryLabel(item.categories[0]))}</p>
            </div>
        </a>`).join('');
}

// level: the heading level for card titles, 2 under a page h1 (Guides) and 3 under a section h2 (Home).
function renderGuideItems(items, level = 3) {
  return items.map(guide => `
        <a href="${escapeHtml(guide.link).replace(/\.html$/, '')}" class="guide-card" data-category="${escapeHtml(guide.category)}">
            <img src="${escapeHtml(guide.image)}" alt="" loading="lazy" class="guide-image loaded">
            <div class="guide-content">
                <h${level}>${escapeHtml(guide.title)}</h${level}>
                <p>${escapeHtml(guide.shortDescription)}</p>
            </div>
        </a>`).join('');
}

// Minimal JPEG dimension reader (scans for the SOF marker) so the build can
// tag portrait images without adding a dependency or a data field.
function readJpegSize(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 4 || buf[0] !== 0xFF || buf[1] !== 0xD8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xFF) { offset += 1; continue; }
    const marker = buf[offset + 1];
    const isSof = marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC;
    if (isSof) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    if (marker === 0xD8 || (marker >= 0xD0 && marker <= 0xD9)) { offset += 2; continue; }
    const length = buf.readUInt16BE(offset + 2);
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}

function isPortraitImage(relativePath) {
  const filePath = path.join(root, relativePath.replace(/^(?:\.\.\/)+/, ''));
  try {
    const size = readJpegSize(filePath);
    return !!(size && size.height > size.width);
  } catch (error) {
    return false;
  }
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// '2026-11-06' -> 'November 2026'. Only the month is shown: most images take several nights.
function formatMonth(isoDate) {
  const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(isoDate));
  if (!match || !monthNames[Number(match[2]) - 1]) {
    throw new Error(`Gallery date "${isoDate}" must look like YYYY-MM-DD.`);
  }
  return `${monthNames[Number(match[2]) - 1]} ${match[1]}`;
}

function renderGalleryDetailContent(item) {
  const rows = item.acquisition.map(row => `
                <tr>
                    <td>${escapeHtml(row.filter)}</td>
                    <td>${escapeHtml(row.exposure)}</td>
                    <td>${escapeHtml(String(row.count))}</td>
                    <td>${escapeHtml(row.total)}</td>
                </tr>`).join('');

  const equipmentHtml = item.equipment.map(entry => `
                <li><strong>${escapeHtml(entry.label)}:</strong> ${escapeHtml(entry.value)}</li>`).join('');

  const descriptionHtml = item.description.map(text => `
                <p>${text}</p>`).join('');

  return {
    imageSrc: escapeHtml(item.webImage || item.detailImage),
    detailHref: escapeHtml(item.detailImage),
    tableRows: `${rows}
                <tr class="total-row">
                    <td colspan="3"><strong>Total integration</strong></td>
                    <td><strong>${escapeHtml(item.duration)}</strong></td>
                </tr>`,
    equipmentHtml,
    aboutHtml: `
            <h2>About the target</h2>${descriptionHtml}`,
  };
}

function slugify(text) {
  return String(text)
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z]+;/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderGuideFigure(figure) {
  const caption = figure.caption ? `<figcaption>${figure.caption}</figcaption>` : '';
  return `<figure class="guide-figure"><img src="${escapeHtml(figure.src)}" alt="${escapeHtml(figure.alt)}" loading="lazy">${caption}</figure>`;
}

function renderGuideDetailContent(guide) {
  const tocEntries = [];
  const usedIds = new Set();

  const bodyHtml = guide.fullContent.map(block => {
    switch (block.type) {
      case 'heading': {
        const base = slugify(block.content) || 'section';
        let id = base;
        let n = 2;
        while (usedIds.has(id)) { id = `${base}-${n}`; n += 1; }
        usedIds.add(id);
        tocEntries.push({ id, text: block.content });
        return `<h2 id="${id}">${block.content}</h2>`;
      }
      case 'subheading': return `<h3>${block.content}</h3>`;
      case 'paragraph': return `<p>${block.content}</p>`;
      case 'list': return `<ul>${block.items.map(item => `<li>${item}</li>`).join('')}</ul>`;
      case 'steps': return `<ol>${block.items.map(item => `<li>${item}</li>`).join('')}</ol>`;
      case 'note': return `<p class="guide-note">${block.content}</p>`;
      case 'code': return `<pre><code>${escapeHtml(block.content)}</code></pre>`;
      case 'image': return `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" loading="lazy" class="guide-detail-image">`;
      case 'figure': return renderGuideFigure(block);
      // Two images side by side (stacked on phones), e.g. before and after.
      case 'compare': return `<div class="guide-compare">${block.images.map(renderGuideFigure).join('')}</div>`;
      default: throw new Error(`Unknown guide block type "${block.type}" in guide ${guide.id}.`);
    }
  }).join('');

  // Only worth a contents list when there are a few sections to jump between.
  const tocHtml = tocEntries.length >= 3
    ? `<aside class="guide-toc" aria-label="Table of contents">
                            <p class="guide-toc-title">On this page</p>
                            <ul>
${tocEntries.map(e => `                                <li><a class="guide-toc-link" href="#${e.id}">${e.text}</a></li>`).join('\n')}
                            </ul>
                        </aside>`
    : '';

  return {
    imageSrc: escapeHtml(guide.detailImage),
    contentHtml: bodyHtml,
    tocHtml,
  };
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, normalize(content), 'utf8');
}

// Reads the <header> or <footer> from site-header.html / site-footer.html and keeps only the
// parts that match the shop and analytics switches, so no link points at a page or feature that isn't live.
function readPartial(fileName, tagName, { withShop, analyticsId }) {
  // Comments are notes for whoever edits the partial, not page content.
  const source = fs.readFileSync(path.join(root, fileName), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const match = source.match(new RegExp(`<${tagName}\\b[\\s\\S]*<\\/${tagName}>`, 'i'));
  if (!match) {
    throw new Error(`Unable to find <${tagName}> in ${fileName}`);
  }
  const remove = [withShop ? 'data-shop-off' : 'data-shop-only', ...(analyticsId ? [] : ['data-analytics-only'])];
  let partial = match[0];
  for (const attribute of remove) {
    partial = partial.replace(new RegExp(`\\s*<(\\w+)\\b[^>]*\\s${attribute}\\b[^>]*>[\\s\\S]*?<\\/\\1>`, 'g'), '');
  }
  return partial.replace(/\s+data-(?:shop-only|shop-off|analytics-only)\b/g, '');
}

// Sections of a page that only apply with the shop or Google Analytics on (data-shop-only,
// data-analytics-only) or off (data-shop-off, data-analytics-off) stay in the file and get the
// hidden attribute while they don't apply.
// The build rewrites the source files, so hiding is used instead of deleting, which couldn't be undone.
function toggleOptional(content, attribute, on) {
  return content.replace(new RegExp(`<([a-z][\\w-]*)\\b([^>]*\\s${attribute}\\b[^>]*)>`, 'gi'), (tag, name, attributes) =>
    `<${name}${attributes.replace(/\s+hidden\s*$/, '')}${on ? '' : ' hidden'}>`);
}

// The cookie banner (consent.js) only goes on the pages when a Google Analytics ID is set.
// Google's own script is never in the page: consent.js adds it after the visitor accepts.
function injectConsent(content, analyticsId) {
  content = content.replace(/\s*<!-- consent -->[\s\S]*?<!-- \/consent -->/g, '');
  if (!analyticsId) return content;
  return replaceRegex(content, /\s*<\/body>/i, `
    <!-- consent -->
    <script src="/consent.js?v=consent-v1" data-ga-id="${escapeHtml(analyticsId)}" defer></script>
    <!-- /consent -->
</body>`, '</body> for the cookie banner script');
}

// Puts the shared header before <main> and the shared footer after it (idempotent across rebuilds).
function injectSiteChrome(content, chrome) {
  // The dark-mode class on <body> is unused: the theme is driven by
  // :root.light-mode on <html>. Drop it so the markup isn't misleading.
  content = content.replace(/<body class="dark-mode">/i, '<body>');
  content = content.replace(/\s*<script[^>]*src="(?:\.\.\/)?load-sidebar\.js"[^>]*>\s*<\/script>\s*/gi, '');

  // Pages from before the top header had a sidebar, an overlay and a separate top bar.
  content = content.replace(/\s*<div id="sidebar-overlay"[^>]*><\/div>/i, '');
  content = content.replace(/<div id="sidebar-container">[\s\S]*?<\/div>(?=\s*<main\b)|<div id="sidebar-container">[\s\S]*?<\/aside>\s*<\/div>/i,
    '<!-- site-header --><!-- /site-header -->');
  if (content.includes('<nav class="top-nav">')) {
    content = replaceHtmlElement(content, '<nav class="top-nav">', 'nav', '', 'old top navigation');
  }

  const headerBlock = /<!-- site-header -->[\s\S]*?<!-- \/site-header -->/;
  if (!headerBlock.test(content)) {
    throw new Error('Unable to locate the <!-- site-header --> markers for the header.');
  }
  content = content.replace(headerBlock, `<!-- site-header -->
    <a class="skip-link" href="#main">Skip to content</a>
    ${chrome.header}
    <!-- /site-header -->`);
  content = content.replace(/<main class="main-content"(?![^>]*\bid=)/, '<main class="main-content" id="main"');
  content = content.replace(/(<main\b[^>]*>)\s*/, '$1\n\n        ');

  // The footer used to sit inside <main>; it now follows it, so it counts as the page footer.
  content = content.replace(/\s*<footer class="site-footer">[\s\S]*?<\/footer>/i, '');
  const mainEnd = content.lastIndexOf('</main>');
  if (mainEnd === -1) {
    throw new Error('Unable to locate </main> for footer injection.');
  }
  const afterMain = mainEnd + '</main>'.length;
  const result = `${content.slice(0, afterMain)}\n    ${chrome.footer}\n    ${content.slice(afterMain).replace(/^\s+/, '')}`;

  // Each page gets exactly one header and one footer, and nothing left over from an earlier build.
  const count = pattern => (result.match(pattern) || []).length;
  if (count(/<header class="site-header"/g) !== 1 || count(/<footer class="site-footer"/g) !== 1 || count(/<footer>/g) !== 0) {
    throw new Error('A page ended up with a broken header or footer. Check site-header.html and site-footer.html.');
  }
  let page = result;
  for (const [attribute, on] of [
    ['data-shop-only', chrome.withShop], ['data-shop-off', !chrome.withShop],
    ['data-analytics-only', Boolean(chrome.analyticsId)], ['data-analytics-off', !chrome.analyticsId],
  ]) {
    page = toggleOptional(page, attribute, on);
  }
  return injectConsent(page, chrome.analyticsId);
}

function injectFavicon(content) {
  // Remove any previously injected favicon block so rebuilds stay idempotent.
  content = content.replace(/\s*<!-- favicons -->[\s\S]*?<!-- \/favicons -->/g, '');

  const block = `
    <!-- favicons -->
    <link rel="icon" href="/brand/v1/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/brand/v1/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/brand/v1/favicon-16x16.png">
    <link rel="icon" type="image/svg+xml" href="/brand/v1/favicon.svg">
    <link rel="apple-touch-icon" sizes="180x180" href="/brand/v1/apple-touch-icon.png">
    <link rel="manifest" href="/brand/v1/site.webmanifest">
    <link rel="mask-icon" href="/brand/v1/safari-pinned-tab.svg" color="#111318">
    <meta name="theme-color" content="#111318">
    <!-- /favicons -->`;

  const viewportRegex = /<meta name="viewport"[^>]*>/i;
  if (!viewportRegex.test(content)) {
    throw new Error('Unable to locate viewport meta for favicon injection.');
  }
  content = content.replace(viewportRegex, match => `${match}${block}`);
  // Keep cached styles and navigation scripts in sync with the generated markup.
  content = content.replace(/href="((?:\.\.\/|\/)?styles\.css)(?:\?[^"]*)?"/g, 'href="$1?v=site-v7"');
  // sidebar.js became site-nav.js when the sidebar became a top header.
  content = content.replace(/src="((?:\.\.\/|\/)?)sidebar\.js/g, 'src="$1site-nav.js');
  content = content.replace(/src="((?:\.\.\/|\/)?(?:site-nav|gallery-filter)\.js)(?:\?[^"]*)?"/g, 'src="$1?v=site-v7"');
  return injectThemeBootstrap(content);
}

function injectThemeBootstrap(content) {
  // Set the saved theme on <html> before first paint so a light-mode visitor
  // never sees a flash of dark. It's inline and early in <head> so it runs
  // without any external script — the page no longer depends on JS to render.
  content = content.replace(/\s*<!-- theme-init -->[\s\S]*?<!-- \/theme-init -->/g, '');
  const block = `
    <!-- theme-init -->
    <script>(function(){try{if(localStorage.getItem('theme')==='light'){document.documentElement.classList.add('light-mode');}}catch(e){}})();</script>
    <!-- /theme-init -->`;
  const charsetRegex = /<meta charset="[^"]*">/i;
  if (!charsetRegex.test(content)) {
    throw new Error('Unable to locate charset meta for theme-init injection.');
  }
  return content.replace(charsetRegex, match => `${match}${block}`);
}

function replaceRegex(source, regex, replacement, description) {
  const matcher = new RegExp(regex.source, regex.flags);
  if (!matcher.test(source)) {
    throw new Error(`Unable to locate ${description} for replacement.`);
  }
  return source.replace(matcher, replacement);
}

function replaceOptional(source, regex) {
  return source.replace(new RegExp(regex.source, regex.flags), '');
}

function findMatchingClosingTag(source, startIndex, tagName) {
  const tagRegex = new RegExp(`<\\s*(\\/)?${tagName}\\b[^>]*>`, 'gi');
  tagRegex.lastIndex = startIndex;

  let depth = 0;
  let match;

  while ((match = tagRegex.exec(source)) !== null) {
    if (!match[1]) {
      depth += 1;
    } else {
      depth -= 1;
      if (depth === 0) {
        return tagRegex.lastIndex;
      }
    }
  }

  return -1;
}

function replaceHtmlElement(source, openTagMatch, tagName, replacement, description) {
  const startIndex = source.indexOf(openTagMatch);
  if (startIndex === -1) {
    throw new Error(`Unable to locate ${description} for replacement.`);
  }

  const endIndex = findMatchingClosingTag(source, startIndex, tagName);
  if (endIndex === -1) {
    throw new Error(`Unable to locate closing </${tagName}> for ${description}.`);
  }

  return source.slice(0, startIndex) + replacement + source.slice(endIndex);
}

function replaceNthHtmlElement(source, openTagMatch, tagName, occurrence, replacement, description) {
  let startIndex = -1;
  let searchIndex = 0;

  for (let i = 0; i < occurrence; i += 1) {
    startIndex = source.indexOf(openTagMatch, searchIndex);
    if (startIndex === -1) {
      throw new Error(`Unable to locate ${description} occurrence ${occurrence} for replacement.`);
    }

    const endIndex = findMatchingClosingTag(source, startIndex, tagName);
    if (endIndex === -1) {
      throw new Error(`Unable to locate closing </${tagName}> for ${description}.`);
    }

    if (i === occurrence - 1) {
      return source.slice(0, startIndex) + replacement + source.slice(endIndex);
    }

    searchIndex = endIndex;
  }

  throw new Error(`Unable to locate ${description} occurrence ${occurrence} for replacement.`);
}

function buildIndex(galleryImages, guidesData, chrome) {
  const filePath = path.join(root, 'index.html');
  let content = normalize(fs.readFileSync(filePath, 'utf8'));

  // Reuse the collection cards, with a smaller selection on the homepage.
  const featuredGuideIds = ['sleep-while-using-telescope-nina', 'stacked-images-look-like'];
  const featuredGuides = featuredGuideIds.map(id => guidesData.find(guide => guide.id === id));
  if (featuredGuides.some(guide => !guide)) {
    throw new Error('A featured homepage guide is missing from the content data.');
  }
  const guidesHtml = renderGuideItems(featuredGuides);

  content = replaceHtmlElement(content, '<div class="gallery-grid" id="home-guides"', 'div', `<div class="gallery-grid" id="home-guides">${guidesHtml}
                </div>`, 'home guides container');

  content = replaceOptional(content, /\s*<script src="gallery-data\.js"><\/script>\r?\n\s*<script src="guides-data\.js"><\/script>\r?\n/);
  content = replaceOptional(content, /<script>[\s\S]*?const homeGuides = document.getElementById\('home-guides'\);[\s\S]*?<\/script>\r?\n/);
  content = injectSiteChrome(content, chrome);
  content = injectFavicon(content);

  writeFile(filePath, content);
  console.log('Updated index.html');
}

function buildGallery(galleryImages, chrome) {
  const filePath = path.join(root, 'gallery.html');
  let content = normalize(fs.readFileSync(filePath, 'utf8'));
  const galleryHtml = renderGalleryItems(galleryImages);

  content = replaceOptional(content, /\s*<!-- Gallery grid populated by gallery-data\.js -->\r?\n/);
  content = replaceHtmlElement(content, '<div class="gallery-grid"', 'div', `<div class="gallery-grid">${galleryHtml}
                </div>`, 'gallery grid container');
  content = replaceOptional(content, /\s*<script src="gallery-data\.js"><\/script>\r?\n/);
  content = injectSiteChrome(content, chrome);
  content = injectFavicon(content);
  writeFile(filePath, content);
  console.log('Updated gallery.html');
}

function buildGuides(guidesData, chrome) {
  const filePath = path.join(root, 'guides.html');
  let content = normalize(fs.readFileSync(filePath, 'utf8'));
  const guidesHtml = renderGuideItems(guidesData, 2);

  content = replaceHtmlElement(content, '<div id="guidesGrid" class="guides-grid"', 'div', `<div id="guidesGrid" class="guides-grid">${guidesHtml}
                </div>`, 'guides grid container');
  content = replaceOptional(content, /\s*<script src="guides-data\.js"><\/script>\r?\n/);
  content = injectSiteChrome(content, chrome);
  content = injectFavicon(content);
  writeFile(filePath, content);
  console.log('Updated guides.html');
}

function buildStaticPages(pagePaths, chrome) {
  pagePaths.forEach(relativePath => {
    const filePath = path.join(root, relativePath);
    let content = normalize(fs.readFileSync(filePath, 'utf8'));
    content = injectSiteChrome(content, chrome);
    content = injectFavicon(content);
    writeFile(filePath, content);
    console.log(`Updated ${relativePath}`);
  });
}

function buildGalleryDetailPages(galleryImages, chrome) {
  galleryImages.forEach((item, index) => {
    const filePath = path.join(root, 'gallery', `${item.id}.html`);
    let content = normalize(fs.readFileSync(filePath, 'utf8'));

    const detailContent = renderGalleryDetailContent(item);

    content = replaceOptional(content, /<p class="lead">[\s\S]*?<\/p>\r?\n/);
    // Older pages had the arrows after the header; they now live inside it.
    content = replaceOptional(content, /\s*<div class="detail-nav">[\s\S]*?<\/div>(?=\s*<div class="image-detail">)/);
    // A missing neighbor renders as an inert span: links that go nowhere
    // shouldn't be reachable with the keyboard.
    const navArrow = (neighbor, arrow, label) => neighbor
      ? `<a href="${escapeHtml(neighbor.id)}" title="${label}: ${escapeHtml(neighbor.title)}" aria-label="${label}: ${escapeHtml(neighbor.title)}">${arrow}</a>`
      : `<span class="disabled" aria-hidden="true">${arrow}</span>`;
    // Title, capture month and arrows all come from gallery-data.js so the page can't drift from its card.
    const headerHtml = `<header class="section-header detail-header">
                    <div class="detail-heading">
                        <h1>${escapeHtml(item.title)}</h1>
                        <p class="detail-date">Captured ${escapeHtml(formatMonth(item.date))}</p>
                    </div>
                    <div class="detail-nav">
                        ${navArrow(galleryImages[index - 1], '←', 'Previous')}
                        ${navArrow(galleryImages[index + 1], '→', 'Next')}
                    </div>
                </header>`;
    content = replaceHtmlElement(content, '<header class="section-header', 'header', headerHtml, 'gallery detail header');
    const pageTitle = escapeHtml(`${item.title} - AstroTaca`);
    content = replaceRegex(content, /<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`, 'page title');
    content = replaceRegex(content, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${pageTitle}">`, 'og:title meta');
    content = replaceRegex(content, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${pageTitle}">`, 'twitter:title meta');

    content = replaceRegex(content, /<tbody>[\s\S]*?<\/tbody>/, `<tbody>${detailContent.tableRows}
                            </tbody>`, 'detail table body');
    content = replaceRegex(content, /<ul class="equipment-list">[\s\S]*?<\/ul>/, `<ul class="equipment-list">${detailContent.equipmentHtml}
                            </ul>`, 'equipment list');
    content = replaceNthHtmlElement(content, '<div class="info-section">', 'div', 2, `<div class="info-section">${detailContent.aboutHtml}
                        </div>`, 'gallery detail info section');

    // Social cards want >=1200px wide; the web rendition qualifies, the 900px preview doesn't.
    const ogImage = `https://astrotaca.com/${(item.webImage || item.detailImage).replace(/^(?:\.\.\/)+/, '')}`;
    content = replaceRegex(content, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(ogImage)}">`, 'og:image meta');
    content = replaceRegex(content, /<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${escapeHtml(item.alt)}">`, 'og:image:alt meta');
    content = replaceRegex(content, /<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${escapeHtml(ogImage)}">`, 'twitter:image meta');

    const detailImageClass = isPortraitImage(item.webImage || item.detailImage) ? 'detail-image portrait' : 'detail-image';
    content = replaceRegex(content, /<img src="[^"]*" alt="[^"]*" class="detail-image[^"]*">/, `<img src="${detailContent.imageSrc}" alt="${escapeHtml(item.alt)}" class="${detailImageClass}">`, 'detail image');
    // The full-resolution link is a secondary (outlined) button; the page has no main action.
    content = replaceRegex(content, /<a href="[^"]*" target="_blank"[^>]*class="btn-link[^"]*">/, `<a href="${detailContent.detailHref}" target="_blank" rel="noopener" class="btn-link btn-secondary">`, 'detail link');

    content = replaceOptional(content, /\s*<script src="\.\.\/gallery-data\.js"><\/script>\r?\n/);
    content = injectSiteChrome(content, chrome);
    content = injectFavicon(content);
    writeFile(filePath, content);
    console.log(`Updated gallery/${item.id}.html`);
  });
}

function buildGuideDetailPages(guidesData, chrome) {
  // A new guide only needs an entry in guides-data.js: its page starts as a copy of an
  // existing guide page, and everything specific to the guide is replaced below.
  const templateGuide = guidesData.find(guide => fs.existsSync(path.join(root, 'guides', `${guide.id}.html`)));
  if (!templateGuide) {
    throw new Error('At least one guide page must exist in guides/ to use as a template.');
  }
  const templatePath = path.join(root, 'guides', `${templateGuide.id}.html`);

  guidesData.forEach(guide => {
    const filePath = path.join(root, 'guides', `${guide.id}.html`);
    const isNew = !fs.existsSync(filePath);
    let content = normalize(fs.readFileSync(isNew ? templatePath : filePath, 'utf8'));

    const guideContent = renderGuideDetailContent(guide);

    // Title, description, links and the "Updated" line all come from guides-data.js.
    const updatedHtml = guide.updated
      ? `\n                    <p class="guide-updated">Updated ${escapeHtml(formatMonth(guide.updated))}</p>`
      : '';
    content = replaceHtmlElement(content, '<header class="section-header', 'header', `<header class="section-header guide-header">
                    <h1>${escapeHtml(guide.title)}</h1>${updatedHtml}
                </header>`, 'guide header');
    const pageTitle = escapeHtml(`${guide.title} - AstroTaca`);
    const description = escapeHtml(guide.description || guide.shortDescription);
    const pageUrl = `https://astrotaca.com/guides/${guide.id}`;
    content = replaceRegex(content, /<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`, 'guide title');
    content = replaceRegex(content, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${pageTitle}">`, 'guide og:title meta');
    content = replaceRegex(content, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${pageTitle}">`, 'guide twitter:title meta');
    content = replaceRegex(content, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`, 'guide description meta');
    content = replaceRegex(content, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${description}">`, 'guide og:description meta');
    content = replaceRegex(content, /<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${description}">`, 'guide twitter:description meta');
    content = replaceRegex(content, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${pageUrl}">`, 'guide canonical link');
    content = replaceRegex(content, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${pageUrl}">`, 'guide og:url meta');
    content = replaceRegex(content, /<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${escapeHtml(guide.title)}">`, 'guide og:image:alt meta');

    const guideOgImage = `https://astrotaca.com/${guide.detailImage.replace(/^(?:\.\.\/)+/, '')}`;
    content = replaceRegex(content, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(guideOgImage)}">`, 'guide og:image meta');
    content = replaceRegex(content, /<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${escapeHtml(guideOgImage)}">`, 'guide twitter:image meta');
    // Guides are articles, not the site itself.
    content = replaceRegex(content, /<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="article">', 'guide og:type meta');

    content = replaceHtmlElement(content, '<div class="guide-detail-image-container">', 'div', `<div class="guide-detail-image-container">
                        <img src="${guideContent.imageSrc}" alt="${escapeHtml(guide.title)}" class="guide-detail-image">
                    </div>`, 'guide detail image container');
    content = replaceHtmlElement(content, '<div class="guide-detail-content">', 'div', `<div class="guide-detail-content">${guideContent.contentHtml}
                    </div>`, 'guide detail content');

    // Table of contents: clear any previous injection, then re-add (idempotent across rebuilds).
    content = replaceOptional(content, /\s*<aside class="guide-toc"[\s\S]*?<\/aside>/i);
    content = replaceOptional(content, /\n\s*<script src="\.\.\/guide-toc\.js"><\/script>/i);
    if (guideContent.tocHtml) {
      content = content.replace('<div class="guide-detail">', `<div class="guide-detail">
                        ${guideContent.tocHtml}`);
      content = content.replace(/(<script src="\.\.\/(?:sidebar|site-nav)\.js(?:\?[^"]*)?"><\/script>)/, '$1\n    <script src="../guide-toc.js"></script>');
    }

    content = replaceOptional(content, /\s*<script src="\.\.\/guides-data\.js"><\/script>\r?\n/);
    content = injectSiteChrome(content, chrome);
    content = injectFavicon(content);

    writeFile(filePath, content);
    console.log(`${isNew ? 'Created' : 'Updated'} guides/${guide.id}.html`);
  });
}

function buildSitemap(galleryImages, guidesData) {
  const staticPaths = ['', 'flatpanel', 'products/flat-panels', 'products/accessories', 'support', 'guides', 'gallery', 'contact', 'privacy'];
  const entries = [
    ...staticPaths.map(p => ({ path: p })),
    ...galleryImages.map(item => ({ path: `gallery/${item.id}`, lastmod: item.date })),
    ...guidesData.map(guide => ({ path: `guides/${guide.id}` })),
  ];

  const urls = entries.map(({ path: pagePath, lastmod }) => {
    const lastmodXml = lastmod ? `\n    <lastmod>${escapeHtml(lastmod)}</lastmod>` : '';
    return `  <url>\n    <loc>https://astrotaca.com/${pagePath}</loc>${lastmodXml}\n  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  writeFile(path.join(root, 'sitemap.xml'), xml);
  console.log('Updated sitemap.xml');
}

// House style: no em dashes in anything a visitor reads. Fails the build with the file and line.
function checkNoEmDashes() {
  const files = [
    ...fs.readdirSync(root).filter(file => file.endsWith('.html')),
    ...['gallery', 'guides', 'products'].flatMap(dir => fs.readdirSync(path.join(root, dir))
      .filter(file => file.endsWith('.html')).map(file => `${dir}/${file}`)),
    'gallery-data.js', 'guides-data.js',
  ];
  const found = [];
  for (const file of files) {
    normalize(fs.readFileSync(path.join(root, file), 'utf8')).split('\n').forEach((line, index) => {
      if (/—|&mdash;|&#8212;|&#x2014;/i.test(line)) found.push(`${file}:${index + 1}`);
    });
  }
  if (found.length) {
    throw new Error(`Em dash found (use a comma, colon or full stop instead): ${found.join(', ')}`);
  }
}

function main() {
  const galleryImages = loadData('gallery-data.js', 'galleryImages');
  const guidesData = loadData('guides-data.js', 'guidesData');
  const switches = { withShop: shopEnabled(), analyticsId: analyticsId() };
  const chrome = {
    ...switches,
    header: readPartial('site-header.html', 'header', switches),
    footer: readPartial('site-footer.html', 'footer', switches).replace('{{year}}', String(new Date().getFullYear())),
  };

  buildIndex(galleryImages, guidesData, chrome);
  buildGallery(galleryImages, chrome);
  buildGuides(guidesData, chrome);
  buildGalleryDetailPages(galleryImages, chrome);
  buildGuideDetailPages(guidesData, chrome);
  buildStaticPages(['contact.html', 'support.html', 'flatpanel.html', 'products/flat-panels.html', 'products/accessories.html', 'shop.html', 'order-complete.html', 'terms.html', 'privacy.html', '404.html'], chrome);
  buildSitemap(galleryImages, guidesData);
  checkNoEmDashes();

  console.log('Static HTML generation complete.');
}

// Build entry point.
main();
