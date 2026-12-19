import fs from 'node:fs';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');
const affSrc = fs.readFileSync(path.resolve('src/data/affiliate.ts'), 'utf8');
const knownAffUrls = new Set([...affSrc.matchAll(/url:\s*'([^']+)'/g)].map((m) => m[1]));

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function pageUrl(file) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404/';
  return '/' + rel.replace(/\/index\.html$/, '/');
}

const files = walkHtml(PROD_DIR);
const allPageUrls = new Set(files.map(pageUrl));
const inboundCount = new Map([...allPageUrls].map((u) => [u, 0]));

let totalInternalLinks = 0;
let brokenInternal = [];
let emptyLinks = [];
let internalNofollow = [];
let affiliateTotal = 0;
const seenAffUrls = new Set();
let missingTargetBlank = 0;
let missingSponsored = 0;
let missingNofollow = 0;
let missingNoopener = 0;
let missingNoreferrer = 0;
let mutatedAffUrls = [];
const failedAffiliateItems = [];
let localhostLeaks = 0;

for (const file of files) {
  const srcUrl = pageUrl(file);
  const rawHtml = fs.readFileSync(file, 'utf8');
  const html = rawHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // Check anchors
  const anchorRegex = /<a\b([^>]*)>/gi;
  let m;
  while ((m = anchorRegex.exec(html)) !== null) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/\bhref="([^"]*)"/i);
    const targetMatch = attrs.match(/\btarget="([^"]*)"/i);
    const relMatch = attrs.match(/\brel="([^"]*)"/i);
    const isAffAttr = /\bdata-affiliate-brand=/i.test(attrs);

    if (!hrefMatch) {
      emptyLinks.push({ srcUrl, attrs });
      continue;
    }

    const href = hrefMatch[1].trim();
    if (!href || href === '#' || href.startsWith('javascript:')) {
      emptyLinks.push({ srcUrl, href });
      continue;
    }

    if (/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(href)) {
      localhostLeaks++;
    }

    const isExternal = /^https?:\/\//i.test(href) && !href.startsWith('https://jiasuqituijian.wiki');
    const isAffiliate = isAffAttr || knownAffUrls.has(href);

    if (isAffiliate) {
      affiliateTotal++;
      seenAffUrls.add(href);
      const target = targetMatch ? targetMatch[1] : '';
      const relTokens = new Set((relMatch ? relMatch[1] : '').toLowerCase().split(/\s+/).filter(Boolean));
      const issues = [];
      if (target !== '_blank') { missingTargetBlank++; issues.push('missing target=_blank'); }
      if (!relTokens.has('sponsored')) { missingSponsored++; issues.push('missing sponsored'); }
      if (!relTokens.has('nofollow')) { missingNofollow++; issues.push('missing nofollow'); }
      if (!relTokens.has('noopener')) { missingNoopener++; issues.push('missing noopener'); }
      if (!relTokens.has('noreferrer')) { missingNoreferrer++; issues.push('missing noreferrer'); }
      if (!knownAffUrls.has(href)) {
        mutatedAffUrls.push({ srcUrl, href });
        issues.push('url not in affiliate registry');
      }
      if (issues.length > 0) failedAffiliateItems.push({ srcUrl, href, issues });
    } else if (!isExternal && href.startsWith('/')) {
      totalInternalLinks++;
      const relTokens = new Set((relMatch ? relMatch[1] : '').toLowerCase().split(/\s+/).filter(Boolean));
      if (relTokens.has('nofollow') || relTokens.has('sponsored')) {
        internalNofollow.push({ srcUrl, href, rel: relMatch ? relMatch[1] : '' });
      }
      const cleanPath = href.split('#')[0].split('?')[0];
      if (cleanPath === '/rss.xml' || cleanPath === '/sitemap-index.xml') {
        if (!fs.existsSync(path.join(PROD_DIR, cleanPath.replace(/^\//, '')))) {
          brokenInternal.push({ srcUrl, href });
        }
      } else {
        const targetFile =
          cleanPath === '/'
            ? path.join(PROD_DIR, 'index.html')
            : path.join(PROD_DIR, cleanPath.replace(/^\//, ''), 'index.html');
        if (!fs.existsSync(targetFile)) {
          brokenInternal.push({ srcUrl, href });
        } else {
          const normalized = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
          if (inboundCount.has(normalized) && normalized !== srcUrl) {
            inboundCount.set(normalized, inboundCount.get(normalized) + 1);
          }
        }
      }
    }
  }
}

const orphanPages = [...inboundCount.entries()]
  .filter(([url, count]) => count === 0 && url !== '/' && url !== '/404/')
  .map(([url]) => url);

const report = {
  scannedPages: files.length,
  totalInternalLinks,
  brokenInternalCount: brokenInternal.length,
  brokenInternal,
  emptyLinkCount: emptyLinks.length,
  emptyLinks,
  internalNofollowCount: internalNofollow.length,
  internalNofollow,
  orphanPageCount: orphanPages.length,
  orphanPages,
  affiliateTotalOccurrences: affiliateTotal,
  uniqueAffiliateUrlsRendered: seenAffUrls.size,
  missingTargetBlank,
  missingSponsored,
  missingNofollow,
  missingNoopener,
  missingNoreferrer,
  mutatedAffiliateUrlCount: mutatedAffUrls.length,
  failedAffiliateItems,
  localhostLeakCount: localhostLeaks,
  passed:
    brokenInternal.length === 0 &&
    emptyLinks.length === 0 &&
    internalNofollow.length === 0 &&
    orphanPages.length === 0 &&
    missingTargetBlank === 0 &&
    missingSponsored === 0 &&
    missingNofollow === 0 &&
    missingNoopener === 0 &&
    missingNoreferrer === 0 &&
    mutatedAffUrls.length === 0 &&
    localhostLeaks === 0 &&
    seenAffUrls.size === 30,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-links.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  scannedPages: report.scannedPages,
  totalInternalLinks: report.totalInternalLinks,
  brokenInternalCount: report.brokenInternalCount,
  emptyLinkCount: report.emptyLinkCount,
  internalNofollowCount: report.internalNofollowCount,
  orphanPageCount: report.orphanPageCount,
  affiliateTotalOccurrences: report.affiliateTotalOccurrences,
  uniqueAffiliateUrlsRendered: report.uniqueAffiliateUrlsRendered,
  missingTargetBlank: report.missingTargetBlank,
  missingSponsored: report.missingSponsored,
  missingNofollow: report.missingNofollow,
  missingNoopener: report.missingNoopener,
  missingNoreferrer: report.missingNoreferrer,
  mutatedAffiliateUrlCount: report.mutatedAffiliateUrlCount,
  passed: report.passed,
}, null, 2));

if (!report.passed) process.exit(1);
