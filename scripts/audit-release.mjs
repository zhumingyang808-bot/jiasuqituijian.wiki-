import { execSync } from 'node:child_process';

const steps = [
  'npm.cmd run test:pricing',
  'npm.cmd run audit:brands',
  'npm.cmd run audit:keywords',
  'npm.cmd run audit:seo',
  'npm.cmd run audit:canonical',
  'npm.cmd run audit:links',
  'npm.cmd run audit:sitemap',
  'npm.cmd run audit:schema',
  'npm.cmd run audit:indexnow',
  'npm.cmd run audit:content',
  'npm.cmd run audit:mobile',
  'npm.cmd run audit:performance',
];

for (const cmd of steps) {
  console.log(`\n=== Running: ${cmd} ===`);
  execSync(cmd, { stdio: 'inherit' });
}

console.log('\n[audit:release] All automated audits PASSED.');
