# RELEASE-CHECKLIST｜jiasuqituijian.wiki 正式上线操作与公网验收清单

## 一、上线前本地门禁（已完成，100% 通过）
- [x] `npm run check`（0 errors, 0 warnings）
- [x] `npm run build`（预览产物 `dist/` 全量 `noindex` 隔离）
- [x] `npm run build:prod`（生产产物 `dist-prod/` 74 页 + Sitemap + RSS + Pagefind）
- [x] `npm run audit:release`（12 项自动化审计全通过）
- [x] `node scripts/audit-prelaunch.mjs`（OG / 图片 Alt / 品牌 1 对 1 链接绑定 / 部署配置全通过）
- [x] 确认无私有资料泄漏（`private/`、`reports/`、`release-packages/` 均已排除于源码包与构建产物）

## 二、Cloudflare Pages 部署配置清单（待站长授权后执行）
- [ ] 将 GitHub 源码推送至目标仓库（或直接上传 `jiasuqituijian.wiki-cloudflare-pages-dist.zip`）。
- [ ] 若使用 Git 自动构建，配置如下参数：
  - **Build command**：`npm run build:prod`
  - **Build output directory**：`dist-prod`
  - **Node version**：自动读取 `.node-version`（`22`）
  - **Production Environment Variables**：`PUBLIC_INDEXABLE=true`（可选：`PUBLIC_BING_VERIFICATION`、`PUBLIC_GSC_VERIFICATION`）
  - **Preview Environment Variables**：`PUBLIC_INDEXABLE=false`
- [ ] 绑定自定义域名 `jiasuqituijian.wiki`，开启强制 HTTPS，统一 `www` 301 重定向至 `https://jiasuqituijian.wiki/`。

## 三、公网上线当天验收清单
- [ ] 验证 `https://jiasuqituijian.wiki/` 返回 HTTP 200 且无混合内容警告。
- [ ] 验证 `https://jiasuqituijian.wiki/robots.txt` 与 `https://jiasuqituijian.wiki/sitemap-index.xml` 返回正确纯文本/XML。
- [ ] 访问随机不存在路径（如 `/test-404-check/`），确认返回真实 HTTP 404 状态码。
- [ ] 检查响应头中 `_headers` 安全策略已生效且不影响首页、工具与 Pagefind 搜索。
- [ ] 实机（iOS Safari + Android Chrome）抽检首页、排行榜、快狸档案、多品牌对比器与选型雷达。
- [ ] 抽检前六名官网推广按钮跳转后，目标注册页正常显示且邀请码参数完整保留。

## 四、搜索引擎与持续运营（上线后授权执行）
- [ ] 接入 Bing Webmaster Tools，提交 `https://jiasuqituijian.wiki/sitemap-index.xml`。
- [ ] 接入 Google Search Console，提交 `https://jiasuqituijian.wiki/sitemap-index.xml`。
- [ ] 验证 `https://jiasuqituijian.wiki/7f4c9a2e8b1d4f60a3c5e7b9d1f3a5c7.txt` 可访问后，再按需执行 IndexNow 推送。
- [ ] 上线后第 7 / 14 / 30 天结合 Bing 与 GSC 真实展现、点击与抓取数据持续优化内容。
