import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const PROD_DIR = path.resolve('dist-prod');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
      let filePath = path.join(rootDir, pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('404');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      res.end(fs.readFileSync(filePath));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const { server, baseUrl } = await startStaticServer(PROD_DIR);
const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });

try {
  const routes = ['/', '/ranking/', '/brands/kuaili/', '/tools/', '/articles/accelerator-buying-guide/'];
  const metrics = [];

  for (const profile of [
    { name: 'desktop', viewport: { width: 1440, height: 900 } },
    { name: 'mobile', viewport: { width: 390, height: 844 } },
  ]) {
    const ctx = await browser.newContext({ viewport: profile.viewport });
    const page = await ctx.newPage();

    for (const r of routes) {
      await page.addInitScript(() => {
        window.__perf = { lcp: 0, cls: 0 };
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) window.__perf.lcp = Math.max(window.__perf.lcp, e.startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) window.__perf.cls += e.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(`${baseUrl}${r}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      const res = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const transferBytes = performance
          .getEntriesByType('resource')
          .reduce((acc, item) => acc + (item.transferSize || 0), nav?.transferSize || 0);
        return {
          domContentLoadedMs: Math.round(nav?.domContentLoadedEventEnd || 0),
          loadMs: Math.round(nav?.loadEventEnd || 0),
          lcpMs: Math.round(window.__perf?.lcp || 0),
          cls: Number((window.__perf?.cls || 0).toFixed(4)),
          transferKb: Number((transferBytes / 1024).toFixed(1)),
        };
      });
      metrics.push({ profile: profile.name, route: r, ...res });
    }
    await ctx.close();
  }

  const passed = metrics.every((m) => m.lcpMs <= 2500 && m.cls <= 0.1);
  const report = {
    environment: 'Local loopback HTTP static server (dist-prod), Headless Chrome Lab Measurement (not CrUX field data)',
    metrics,
    passed,
  };
  fs.mkdirSync(path.resolve('reports'), { recursive: true });
  fs.writeFileSync(path.resolve('reports/audit-performance.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ sampleCount: metrics.length, maxLcpMs: Math.max(...metrics.map((m) => m.lcpMs)), maxCls: Math.max(...metrics.map((m) => m.cls)), passed }, null, 2));
  if (!passed) process.exit(1);
} finally {
  await browser.close();
  server.close();
}
