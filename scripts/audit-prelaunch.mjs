import fs from 'node:fs';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');
const PREVIEW_DIR = path.resolve('dist');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

// Parse brandId -> url map from src/data/affiliate.ts
const affSrc = fs.readFileSync(path.resolve('src/data/affiliate.ts'), 'utf8');
const affMap = new Map();
for (const m of affSrc.matchAll(/brandId:\s*'([^']+)',\s*\n\s*url:\s*'([^']+)',\s*\n\s*inviteCode:\s*'([^']+)'/g)) {
  affMap.set(m[1], { url: m[2], inviteCode: m[3] });
}

const files = walkHtml(PROD_DIR);
let ogErrors = 0;
let imgAltErrors = 0;
let brandUrlMismatches = [];
let brandTemplateErrors = [];
let undefinedLeakCount = 0;

for (const file of files) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const cleanHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // 1. Open Graph completeness
  for (const prop of ['og:type', 'og:title', 'og:description', 'og:url', 'og:site_name', 'og:image']) {
    if (!new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`, 'i').test(html)) {
      ogErrors++;
    }
  }

  // 2. <img> alt attribute check
  for (const m of cleanHtml.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt="/i.test(m[1])) imgAltErrors++;
  }

  // 3. 1-to-1 brandId -> affiliate URL & inviteCode alignment
  for (const m of cleanHtml.matchAll(/<a\b([^>]*data-affiliate-brand="([^"]+)"[^>]*)>/gi)) {
    const attrs = m[1];
    const brandId = m[2];
    const href = attrs.match(/\bhref="([^"]+)"/i)?.[1] || '';
    const expected = affMap.get(brandId);
    if (!expected || href !== expected.url || !href.includes(expected.inviteCode)) {
      brandUrlMismatches.push({ rel, brandId, href, expected: expected?.url });
    }
  }

  // 4. Check for accidental NaN / undefined / null / Infinity rendered in visible text
  const mainMatch = cleanHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const visibleText = (mainMatch ? mainMatch[1] : cleanHtml).replace(/<[^>]+>/g, ' ');
  if (/\b(NaN|undefined|Infinity)\b/.test(visibleText)) {
    // Allow technical mention only in articles discussing code; flag on brand/ranking/tools pages
    if (!rel.startsWith('articles/')) {
      undefinedLeakCount++;
    }
  }

  // 5. Brand archive page integrity check
  if (rel.startsWith('brands/') && rel !== 'brands/index.html') {
    const slug = rel.split('/')[1];
    const expected = affMap.get(slug);
    if (!expected || !cleanHtml.includes(expected.url) || !cleanHtml.includes('常见问题')) {
      brandTemplateErrors.push(slug);
    }
  }
}

// 6. Deployment config verification
const headersPath = path.join(PROD_DIR, '_headers');
const headersText = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, 'utf8') : '';
const deployConfig = {
  nodeVersionFileExists: fs.existsSync(path.resolve('.node-version')),
  nodeVersionValue: fs.existsSync(path.resolve('.node-version'))
    ? fs.readFileSync(path.resolve('.node-version'), 'utf8').trim()
    : null,
  prodDirExists: fs.existsSync(PROD_DIR),
  previewDirExists: fs.existsSync(PREVIEW_DIR),
  headersInProd: fs.existsSync(headersPath),
  hasXContentTypeOptions: headersText.includes('X-Content-Type-Options'),
  hasReferrerPolicy: headersText.includes('Referrer-Policy'),
  hasPermissionsPolicy: headersText.includes('Permissions-Policy'),
  hasCSP: headersText.includes('Content-Security-Policy'),
  prodRobotsExists: fs.existsSync(path.join(PROD_DIR, 'robots.txt')),
  prodSitemapExists: fs.existsSync(path.join(PROD_DIR, 'sitemap-index.xml')),
  prodRssExists: fs.existsSync(path.join(PROD_DIR, 'rss.xml')),
  prod404Exists: fs.existsSync(path.join(PROD_DIR, '404.html')),
  prodPagefindExists: fs.existsSync(path.join(PROD_DIR, 'pagefind/pagefind-ui.js')),
};

const deployOk = Object.values(deployConfig).every((v) => v !== false && v !== null);

const report = {
  scannedPages: files.length,
  affiliateRegistryCount: affMap.size,
  ogErrorCount: ogErrors,
  imgAltErrorCount: imgAltErrors,
  brandUrlMismatchCount: brandUrlMismatches.length,
  brandUrlMismatches,
  brandTemplateErrorCount: brandTemplateErrors.length,
  undefinedLeakCount,
  deployConfig,
  deployOk,
  passed:
    files.length >= 74 &&
    affMap.size === 30 &&
    ogErrors === 0 &&
    imgAltErrors === 0 &&
    brandUrlMismatches.length === 0 &&
    brandTemplateErrors.length === 0 &&
    undefinedLeakCount === 0 &&
    deployOk,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-prelaunch.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
