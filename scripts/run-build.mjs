import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] === 'prod' ? 'prod' : 'preview';
const isProd = mode === 'prod';
const outDir = isProd ? 'dist-prod' : 'dist';

const env = {
  ...process.env,
  PUBLIC_INDEXABLE: isProd ? 'true' : 'false',
  ASTRO_OUT_DIR: `./${outDir}`,
};

const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

console.log(`[build] Starting Astro build (${mode}) -> ./${outDir} (PUBLIC_INDEXABLE=${env.PUBLIC_INDEXABLE})`);
execSync(`${npxBin} astro build`, { stdio: 'inherit', env });

const robotsPath = path.resolve(outDir, 'robots.txt');
if (isProd) {
  const prodRobots = [
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: https://jiasuqituijian.wiki/sitemap-index.xml',
    '',
  ].join('\n');
  fs.writeFileSync(robotsPath, prodRobots, 'utf8');
  console.log('[build] Wrote production robots.txt');
} else {
  // 预览环境保留抓取权限以便爬虫读取页面 noindex，不提供正式地图指向
  const previewRobots = [
    'User-agent: *',
    'Allow: /',
    '# Preview build: pages output meta robots noindex, nofollow',
    '',
  ].join('\n');
  fs.writeFileSync(robotsPath, previewRobots, 'utf8');
  console.log('[build] Wrote preview robots.txt');
}

console.log(`[build] Running Pagefind indexing on ./${outDir}...`);
execSync(`${npxBin} pagefind --site ${outDir}`, { stdio: 'inherit', env });
console.log(`[build] Completed ${mode} build successfully.`);
