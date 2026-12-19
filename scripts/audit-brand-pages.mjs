import fs from 'node:fs';
import path from 'node:path';

const sourceBrandFile = 'c:/Users/Lenovo/Desktop/资料/反重力指令/00机场品牌信息31.txt';
const rawSource = fs.readFileSync(sourceBrandFile, 'utf8');
const rawUrls = [...new Set([...rawSource.matchAll(/https?:\/\/[^\s\u4e00-\u9fa5]+/g)].map((m) => m[0]))];

const affSrc = fs.readFileSync(path.resolve('src/data/affiliate.ts'), 'utf8');
const affUrls = [...affSrc.matchAll(/url:\s*'([^']+)'/g)].map((m) => m[1]);

const rankSrc = fs.readFileSync(path.resolve('src/data/rankings.ts'), 'utf8');
const rankedIds = [...rankSrc.matchAll(/'([a-z0-9]+)'/g)].map((m) => m[1]);
const expectedTopSix = ['kuaili', 'jilianyun', 'guangnianti', 'dalaoyun', 'guangsuyun', 'muguangjiasu'];
const topSixMatch = expectedTopSix.every((id, idx) => rankedIds[idx] === id);

const missingInCode = rawUrls.filter((u) => !affUrls.includes(u));
const extraInCode = affUrls.filter((u) => !rawUrls.includes(u));

const prodDir = path.resolve('dist-prod/brands');
const missingBrandPages = rankedIds.filter(
  (id) => !fs.existsSync(path.join(prodDir, id, 'index.html'))
);

const report = {
  uniqueSourceUrls: rawUrls.length,
  affiliateEntriesInCode: affUrls.length,
  rankedBrandCount: rankedIds.length,
  topSixOrderVerified: topSixMatch,
  missingInCode,
  extraInCode,
  missingBrandPages,
  passed:
    rawUrls.length === 30 &&
    affUrls.length === 30 &&
    rankedIds.length === 30 &&
    topSixMatch &&
    missingInCode.length === 0 &&
    extraInCode.length === 0 &&
    missingBrandPages.length === 0,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-brand-pages.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
