import fs from 'node:fs';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walkHtml(PROD_DIR);
let totalScripts = 0;
const errors = [];
const typeCounts = {};

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const m of scripts) {
    totalScripts++;
    try {
      const obj = JSON.parse(m[1]);
      const t = obj['@type'];
      if (!t) errors.push({ file, issue: 'missing @type' });
      else typeCounts[t] = (typeCounts[t] || 0) + 1;

      const raw = JSON.stringify(obj);
      if (/AggregateRating|reviewCount|https?:\/\/(localhost|127\.0\.0\.1)/.test(raw)) {
        errors.push({ file, issue: 'disallowed schema field or localhost URL detected' });
      }
    } catch (err) {
      errors.push({ file, issue: `invalid JSON: ${err.message}` });
    }
  }
}

const report = {
  scannedPages: files.length,
  totalJsonLdBlocks: totalScripts,
  typeCounts,
  errorCount: errors.length,
  errors,
  passed: totalScripts > 0 && errors.length === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-schema.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ scannedPages: report.scannedPages, totalJsonLdBlocks: report.totalJsonLdBlocks, typeCounts: report.typeCounts, errorCount: report.errorCount, passed: report.passed }, null, 2));
if (!report.passed) process.exit(1);
