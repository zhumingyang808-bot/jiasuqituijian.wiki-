import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const PROD_DIR = path.resolve('dist-prod');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(reqUrl.pathname);
      let filePath = path.join(rootDir, pathname);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const notFound = path.join(rootDir, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : '404');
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

const { server, baseUrl } = await startStaticServer(PROD_DIR);
const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });

try {
  const viewports = [
    { name: '320x568', width: 320, height: 568 },
    { name: '375x812', width: 375, height: 812 },
    { name: '390x844', width: 390, height: 844 },
    { name: '430x932', width: 430, height: 932 },
    { name: '768x1024', width: 768, height: 1024 },
    { name: '1024x768', width: 1024, height: 768 },
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1920x1080', width: 1920, height: 1080 },
  ];

  const samplePages = ['/', '/ranking/', '/brands/kuaili/', '/compare/', '/tools/', '/articles/accelerator-buying-guide/', '/search/'];
  const overflowIssues = [];
  const consoleErrors = [];
  const failedRequests = [];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push({ vp: vp.name, text: msg.text() });
    });
    page.on('pageerror', (err) => consoleErrors.push({ vp: vp.name, text: err.message }));
    page.on('requestfailed', (req) => failedRequests.push({ vp: vp.name, url: req.url(), reason: req.failure()?.errorText }));

    const pagesToCheck = vp.width <= 430 || vp.width === 1440 ? samplePages : ['/', '/ranking/', '/tools/'];
    for (const p of pagesToCheck) {
      await page.goto(`${baseUrl}${p}`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => {
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        };
      });
      if (overflow.scrollWidth > overflow.clientWidth + 1) {
        overflowIssues.push({ vp: vp.name, page: p, ...overflow });
      }
    }

    // Capture required screenshots
    fs.mkdirSync(path.resolve('reports/screenshots'), { recursive: true });
    if (vp.name === '1440x900') {
      await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.resolve('reports/screenshots/home-desktop-1440.png'), fullPage: false });
      await page.screenshot({ path: path.resolve('reports/screenshots/home-desktop-full.png'), fullPage: true });
    }
    if (vp.name === '390x844') {
      await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.resolve('reports/screenshots/home-mobile-390.png'), fullPage: false });
      await page.screenshot({ path: path.resolve('reports/screenshots/home-mobile-full.png'), fullPage: true });
    }
    await context.close();
  }

  // Interactive E2E verification + Dynamic DOM affiliate link check
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const toolResults = {};

  // 1. Signal Radar + dynamic affiliate attributes
  await page.goto(`${baseUrl}/tools/`, { waitUntil: 'networkidle' });
  await page.selectOption('#radar-budget', '20');
  await page.waitForTimeout(100);
  const radarCountText = await page.textContent('#radar-match-count');
  const dynamicAffCheck = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('#radar-results a[data-affiliate-brand]'));
    return {
      count: links.length,
      allValid: links.every(
        (a) =>
          a.getAttribute('target') === '_blank' &&
          a.getAttribute('rel') === 'sponsored nofollow noopener noreferrer'
      ),
    };
  });
  toolResults.signalRadar = { radarCountText, dynamicAffCheck, passed: dynamicAffCheck.count > 0 && dynamicAffCheck.allValid };

  // 2. Compare Tool
  await page.click('#compare-clear');
  await page.waitForTimeout(50);
  const checkboxes = page.locator('#compare-picker input[type="checkbox"]');
  await checkboxes.nth(0).check();
  await checkboxes.nth(4).check();
  await page.waitForTimeout(100);
  const compareAff = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('#compare-table a[data-affiliate-brand]'));
    return {
      count: links.length,
      allValid: links.every(
        (a) =>
          a.getAttribute('target') === '_blank' &&
          a.getAttribute('rel') === 'sponsored nofollow noopener noreferrer'
      ),
    };
  });
  toolResults.compareTool = { compareAff, passed: compareAff.count === 2 && compareAff.allValid };

  // 3. Cost Calculator (normal + edge invalid input)
  await page.fill('#calc-amount', '22');
  await page.fill('#calc-traffic', '150');
  await page.fill('#calc-discount', '80');
  await page.fill('#calc-usage', '100');
  const normalEff = await page.textContent('#out-effective');
  await page.fill('#calc-amount', '-5');
  const errVisible = await page.isVisible('#calc-error');
  toolResults.costCalculator = { normalEff, errVisible, passed: normalEff === '¥17.60' && errVisible };

  // 4. Troubleshoot Tool
  await page.click('[data-stage-btn="subscription"]');
  const subVisible = await page.isVisible('[data-stage-panel="subscription"]');
  toolResults.troubleshootTool = { subVisible, passed: subVisible };

  // 5. Mobile Drawer test at 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#mobile-menu-open');
  const drawerOpen = await page.isVisible('#mobile-drawer');
  await page.click('#mobile-menu-close');
  const drawerClosed = !(await page.isVisible('#mobile-drawer'));
  toolResults.mobileDrawer = { drawerOpen, drawerClosed, passed: drawerOpen && drawerClosed };

  // 6. Pagefind Search test
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  const pfInput = page.locator('.pagefind-ui__search-input');
  await pfInput.waitFor({ timeout: 5000 });
  await pfInput.fill('快狸');
  await page.waitForTimeout(600);
  const resultCount = await page.locator('.pagefind-ui__result').count();
  toolResults.pagefindSearch = { query: '快狸', resultCount, passed: resultCount > 0 };

  await ctx.close();

  const allToolsPassed = Object.values(toolResults).every((t) => t.passed);
  const report = {
    browserEngine: 'Chromium (Local Chrome headless via playwright-core)',
    testedViewports: viewports.map((v) => v.name),
    overflowIssueCount: overflowIssues.length,
    overflowIssues,
    consoleErrorCount: consoleErrors.length,
    consoleErrors,
    failedRequestCount: failedRequests.length,
    failedRequests,
    toolResults,
    screenshots: [
      'reports/screenshots/home-desktop-1440.png',
      'reports/screenshots/home-desktop-full.png',
      'reports/screenshots/home-mobile-390.png',
      'reports/screenshots/home-mobile-full.png',
    ],
    passed: overflowIssues.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0 && allToolsPassed,
  };

  fs.writeFileSync(path.resolve('reports/audit-mobile.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    overflowIssueCount: report.overflowIssueCount,
    consoleErrorCount: report.consoleErrorCount,
    failedRequestCount: report.failedRequestCount,
    allToolsPassed,
    pagefindResultsForKuaili: toolResults.pagefindSearch.resultCount,
    passed: report.passed,
  }, null, 2));

  if (!report.passed) process.exit(1);
} finally {
  await browser.close();
  server.close();
}
