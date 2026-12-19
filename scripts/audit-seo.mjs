import fs from 'node:fs';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');
const PREVIEW_DIR = path.resolve('dist');

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function relUrl(baseDir, file) {
  const rel = path.relative(baseDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404/';
  return '/' + rel.replace(/\/index\.html$/, '/');
}

const prodFiles = walkHtml(PROD_DIR);
const previewFiles = walkHtml(PREVIEW_DIR);

const titles = new Map();
const descriptions = new Map();
const duplicateTitles = [];
const duplicateDescriptions = [];
const h1Issues = [];
const missingMeta = [];
const indexableUrls = [];
const noindexUrls = [];
const forbiddenHits = [];

const FORBIDDEN_FRONTEND = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实',
  '商业合作排序',
];

for (const file of prodFiles) {
  const url = relUrl(PROD_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];

  if (!titleMatch || !titleMatch[1].trim()) {
    missingMeta.push({ url, issue: 'missing title' });
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) duplicateTitles.push({ title: t, urls: [titles.get(t), url] });
    else titles.set(t, url);
  }

  if (!descMatch || !descMatch[1].trim()) {
    missingMeta.push({ url, issue: 'missing description' });
  } else {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) duplicateDescriptions.push({ description: d, urls: [descriptions.get(d), url] });
    else descriptions.set(d, url);
  }

  if (h1Matches.length !== 1) {
    h1Issues.push({ url, count: h1Matches.length });
  }

  const robots = robotsMatch ? robotsMatch[1].toLowerCase() : '';
  if (robots.includes('noindex')) noindexUrls.push({ url, robots });
  else indexableUrls.push(url);

  for (const term of FORBIDDEN_FRONTEND) {
    if (html.includes(term)) {
      forbiddenHits.push({ url, term });
    }
  }
}

// Verify preview isolation (every preview page must be noindex)
let previewLeakCount = 0;
for (const file of previewFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  if (!robotsMatch || !robotsMatch[1].toLowerCase().includes('noindex')) {
    previewLeakCount++;
  }
}

const report = {
  prodHtmlCount: prodFiles.length,
  indexableCount: indexableUrls.length,
  noindexCount: noindexUrls.length,
  noindexUrls,
  duplicateTitleCount: duplicateTitles.length,
  duplicateTitles,
  duplicateDescriptionCount: duplicateDescriptions.length,
  duplicateDescriptions,
  h1IssueCount: h1Issues.length,
  h1Issues,
  missingMetaCount: missingMeta.length,
  missingMeta,
  forbiddenFrontendHits: forbiddenHits,
  previewHtmlCount: previewFiles.length,
  previewIndexLeakCount: previewLeakCount,
  passed:
    prodFiles.length > 0 &&
    duplicateTitles.length === 0 &&
    duplicateDescriptions.length === 0 &&
    h1Issues.length === 0 &&
    missingMeta.length === 0 &&
    forbiddenHits.length === 0 &&
    previewLeakCount === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-seo.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  prodHtmlCount: report.prodHtmlCount,
  indexableCount: report.indexableCount,
  noindexCount: report.noindexCount,
  duplicateTitleCount: report.duplicateTitleCount,
  duplicateDescriptionCount: report.duplicateDescriptionCount,
  h1IssueCount: report.h1IssueCount,
  forbiddenFrontendHits: report.forbiddenFrontendHits.length,
  previewIndexLeakCount: report.previewIndexLeakCount,
  passed: report.passed,
}, null, 2));

if (!report.passed) process.exit(1);
