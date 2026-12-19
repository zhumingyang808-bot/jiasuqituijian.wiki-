import fs from 'node:fs';
import path from 'node:path';

const keywordsSrc = fs.readFileSync(path.resolve('src/data/keywords.ts'), 'utf8');
const prodDir = path.resolve('dist-prod');

const entries = [...keywordsSrc.matchAll(/primaryKeyword:\s*'([^']+)'[\s\S]*?url:\s*'([^']+)'/g)].map(
  (m) => ({ keyword: m[1], url: m[2] })
);

const seenKw = new Set();
const dupKw = [];
const missingUrls = [];

for (const e of entries) {
  if (seenKw.has(e.keyword)) dupKw.push(e.keyword);
  seenKw.add(e.keyword);

  const expectedFile =
    e.url === '/'
      ? path.join(prodDir, 'index.html')
      : path.join(prodDir, e.url.replace(/^\//, ''), 'index.html');
  if (!fs.existsSync(expectedFile)) {
    missingUrls.push(e.url);
  }
}

const report = {
  totalMappedKeywords: entries.length,
  duplicatePrimaryKeywords: dupKw,
  missingTargetUrls: missingUrls,
  passed: entries.length >= 15 && dupKw.length === 0 && missingUrls.length === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-keywords.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
