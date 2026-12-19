import fs from 'node:fs';
import path from 'node:path';

const KEY = '7f4c9a2e8b1d4f60a3c5e7b9d1f3a5c7';
const prodKeyFile = path.resolve('dist-prod', `${KEY}.txt`);
const exists = fs.existsSync(prodKeyFile);
const content = exists ? fs.readFileSync(prodKeyFile, 'utf8').trim() : '';

const report = {
  keyFile: `/${KEY}.txt`,
  existsInProd: exists,
  contentMatchesKey: content === KEY,
  liveSubmissionStatus: 'not_submitted_pending_authorization',
  passed: exists && content === KEY,
};

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/audit-indexnow.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
