import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jiasuqituijian.wiki';
const KEY = '7f4c9a2e8b1d4f60a3c5e7b9d1f3a5c7';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

async function collectUrls() {
  const localSitemap = path.resolve('dist-prod/sitemap-0.xml');
  let xml = '';
  if (fs.existsSync(localSitemap)) {
    xml = fs.readFileSync(localSitemap, 'utf8');
  } else {
    const res = await fetch(`https://${HOST}/sitemap-0.xml`);
    if (!res.ok) throw new Error(`Failed to fetch live sitemap: HTTP ${res.status}`);
    xml = await res.text();
  }
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  // Verify key file is live before submitting so we never spam IndexNow on an undeployed domain
  const keyCheck = await fetch(KEY_LOCATION).catch(() => null);
  if (!keyCheck || !keyCheck.ok) {
    console.log(
      `[indexnow] Skip submission: ${KEY_LOCATION} is not reachable yet (status=${keyCheck?.status ?? 'network_error'}). Deploy site to https://${HOST}/ first.`
    );
    return;
  }

  const urlList = await collectUrls();
  if (urlList.length === 0) {
    console.log('[indexnow] No URLs found in sitemap.');
    return;
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  console.log(`[indexnow] Submitted ${urlList.length} URLs -> HTTP ${res.status}`);
  if (!res.ok && res.status !== 202) {
    const text = await res.text().catch(() => '');
    throw new Error(`IndexNow submission failed (${res.status}): ${text}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
