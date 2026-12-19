import fs from 'node:fs';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');
const SITE_ORIGIN = 'https://jiasuqituijian.wiki';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function expectedCanonical(file) {
  const rel = path.relative(PROD_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  if (rel === '404.html') return `${SITE_ORIGIN}/404/`;
  return `${SITE_ORIGIN}/${rel.replace(/\/index\.html$/, '/')}`;
}

const files = walkHtml(PROD_DIR);
const errors = [];
const seen = new Set();

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const matches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
  const exp = expectedCanonical(file);
  if (matches.length !== 1) {
    errors.push({ file, issue: `canonical count=${matches.length}` });
    continue;
  }
  const actual = matches[0][1];
  if (actual !== exp) {
    errors.push({ file, issue: `mismatch actual=${actual} expected=${exp}` });
  }
  if (/localhost|127\.0\.0\.1/.test(actual)) {
    errors.push({ file, issue: `localhost canonical=${actual}` });
  }
  if (seen.has(actual)) {
    errors.push({ file, issue: `duplicate canonical=${actual}` });
  }
  seen.add(actual);
}

const report = {
  scannedPages: files.length,
  canonicalErrorCount: errors.length,
  errors,
  passed: files.length > 0 && errors.length === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-canonical.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ scannedPages: report.scannedPages, canonicalErrorCount: report.canonicalErrorCount, passed: report.passed }, null, 2));
if (!report.passed) process.exit(1);
