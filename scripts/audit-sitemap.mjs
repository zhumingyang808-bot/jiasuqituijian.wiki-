import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const PROD_DIR = path.resolve('dist-prod');
const SITE_ORIGIN = 'https://jiasuqituijian.wiki';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(reqUrl.pathname);
      let filePath = path.join(rootDir, pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const notFound = path.join(rootDir, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : '404 Not Found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const { server, baseUrl } = await startStaticServer(PROD_DIR);

try {
  // 1. Check robots.txt
  const robotsRes = await fetch(`${baseUrl}/robots.txt`);
  const robotsText = await robotsRes.text();
  const robotsOk =
    robotsRes.status === 200 &&
    robotsText.includes('Allow: /') &&
    robotsText.includes(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);

  // 2. Check sitemap-index.xml and child sitemaps via HTTP
  const idxRes = await fetch(`${baseUrl}/sitemap-index.xml`);
  const idxXml = await idxRes.text();
  const idxIsXml = idxRes.status === 200 && idxXml.includes('<sitemapindex') && !idxXml.includes('<!doctype html');
  const childLocs = [...idxXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  const sitemapUrls = new Set();
  for (const loc of childLocs) {
    const relPath = loc.replace(SITE_ORIGIN, '');
    const childRes = await fetch(`${baseUrl}${relPath}`);
    const childXml = await childRes.text();
    if (childRes.status !== 200 || !childXml.includes('<urlset')) {
      throw new Error(`Invalid child sitemap: ${loc}`);
    }
    for (const m of childXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      sitemapUrls.add(m[1]);
    }
  }

  // 3. Build indexable canonical URL set from real HTML
  const indexableSet = new Set();
  for (const file of walkHtml(PROD_DIR)) {
    const html = fs.readFileSync(file, 'utf8');
    const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '').toLowerCase();
    if (robots.includes('noindex')) continue;
    const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
    if (canon) indexableSet.add(canon);
  }

  const missingInSitemap = [...indexableSet].filter((u) => !sitemapUrls.has(u));
  const extraInSitemap = [...sitemapUrls].filter((u) => !indexableSet.has(u));

  // 4. Check RSS
  const rssRes = await fetch(`${baseUrl}/rss.xml`);
  const rssText = await rssRes.text();
  const rssItems = [...rssText.matchAll(/<item>/g)].length;
  const rssOk = rssRes.status === 200 && rssText.includes('<rss') && rssItems >= 15;

  // 5. Check real HTTP 404 on 3 random missing paths
  const badPaths = ['/non-existent-alpha-404/', '/random-missing-beta/', '/does-not-exist-gamma/'];
  const status404Checks = [];
  for (const p of badPaths) {
    const r = await fetch(`${baseUrl}${p}`);
    const body = await r.text();
    status404Checks.push({ path: p, status: r.status, hasNoindex: body.includes('noindex') });
  }
  const all404Valid = status404Checks.every((c) => c.status === 404 && c.hasNoindex);

  const report = {
    robotsOk,
    robotsText: robotsText.trim(),
    sitemapIndexOk: idxIsXml,
    childSitemaps: childLocs,
    sitemapUrlCount: sitemapUrls.size,
    indexableUrlCount: indexableSet.size,
    missingInSitemap,
    extraInSitemap,
    rssOk,
    rssItemCount: rssItems,
    status404Checks,
    all404Valid,
    passed:
      robotsOk &&
      idxIsXml &&
      missingInSitemap.length === 0 &&
      extraInSitemap.length === 0 &&
      rssOk &&
      all404Valid,
  };

  fs.mkdirSync(path.resolve('reports'), { recursive: true });
  fs.writeFileSync(path.resolve('reports/audit-sitemap.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    robotsOk: report.robotsOk,
    sitemapIndexOk: report.sitemapIndexOk,
    sitemapUrlCount: report.sitemapUrlCount,
    indexableUrlCount: report.indexableUrlCount,
    missingInSitemapCount: report.missingInSitemap.length,
    extraInSitemapCount: report.extraInSitemap.length,
    rssOk: report.rssOk,
    rssItemCount: report.rssItemCount,
    all404Valid: report.all404Valid,
    passed: report.passed,
  }, null, 2));

  if (!report.passed) process.exit(1);
} finally {
  server.close();
}
