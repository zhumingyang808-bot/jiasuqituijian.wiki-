# CONTENT-REGISTRY｜本站独立内容资产登记簿（jiasuqituijian.wiki）

> 用于跨站内容查重与长期维护。仅记录脱敏后的主题、URL、比较维度与证据类别，不含私有推广参数。

## 一、核心页面架构
- 首页（`/`）：高速信号实验室决策台（3D 拓扑 + 选型雷达 + Top 6 账本 + 场景矩阵 + 30 品牌目录 + 知识图谱 + FAQ）
- 一级与二级商业专题（`/accelerator/`、`/ranking/`、`/cheap/`、`/stable/`、`/value/`、`/monthly/`、`/unlimited/`、`/compare/`、`/brands/`、`/reviews/`）
- 30 家品牌独立档案（`/brands/[slug]/`）：统一调用 `src/data/brands.ts` + `plans.ts` + `affiliate.ts`
- 技术与知识中心（`/vpn/`、`/clients/`、`/tutorials/`、`/technology/`、`/troubleshoot/`、`/tools/`、`/knowledge/`）
- 站点制度与辅助页（`/about/`、`/changelog/`、`/corrections/`、`/privacy/`、`/disclaimer/`、`/sitemap/`、`/search/`、`404.html`、`/rss.xml`）

## 二、18 篇独立深度文章清单

| 序号 | URL | 栏目 | 主关键词 | 独有角度与数据资产 |
|---|---|---|---|---|
| 01 | `/articles/accelerator-buying-guide/` | pillar | 加速器推荐完整指南 | 四步流量/周期/线路/容灾框架 + 实录套餐映射 |
| 02 | `/articles/pricing-and-per-gb-cost/` | pillar | 机场套餐成本核算 | 四公式账本 + 30GB 低利用率反直觉实算表 |
| 03 | `/articles/top-six-brands-comparison/` | review | 编辑精选前六名横评 | 快狸/极连云/光年梯/大佬云/光速云/暮光加速分工拆解 |
| 04 | `/articles/vpn-vs-airport-architecture/` | vpn | VPN与代理机场的区别 | OSI L3 隧道 vs L4/L7 规则代理底层对照 |
| 05 | `/articles/clash-verge-rev-setup-guide/` | clients | Clash Verge Rev教程 | Windows/macOS 导入、Rule 验证与 TUN 服务模式 |
| 06 | `/articles/shadowrocket-ios-guide/` | clients | Shadowrocket教程 | 外区安全注意、全局路由 Config 与按需连接 |
| 07 | `/articles/sing-box-vs-mihomo-kernels/` | clients | Mihomo与sing-box对比 | YAML vs JSON、`.mrs`/`.srs` 规则集与路由器内存 |
| 08 | `/articles/beginner-subscription-workflow/` | tutorials | 加速器新手上手清单 | 15 分钟五检查点操作清单与双订阅槽位 |
| 09 | `/articles/iepl-iplc-vs-relay-lines/` | technology | IEPL与IPLC专线区别 | 公网直连/中转/IEPL/IPLC 跨境路径拆解 |
| 10 | `/articles/vless-trojan-hysteria2-protocols/` | technology | VLESS和Hysteria2区别 | TCP/TLS 与 UDP/QUIC 弱网抗丢包切换口诀 |
| 11 | `/articles/dns-leak-and-routing/` | technology | DNS泄漏与Fake-IP原理 | Fake-IP 虚拟映射与国内 CDN 加速防劣化 |
| 12 | `/articles/static-residential-ip-guide/` | technology | 美国静态住宅IP区别 | IDC 共享段 vs ISP 家宽风控边界与快狸定制说明 |
| 13 | `/articles/troubleshoot-subscription-403/` | troubleshoot | 订阅更新失败403 | 代理死循环、Token 重置、UA 与 5G 交叉排查 |
| 14 | `/articles/troubleshoot-node-timeout/` | troubleshoot | 节点连接超时解决 | 时钟偏移、SwitchyOmega 抢占与端口冲突恢复 |
| 15 | `/articles/ai-tools-network-guide/` | troubleshoot | AI工具节点与分流配置 | ChatGPT/Claude/Gemini 避开香港节点与策略组分流 |
| 16 | `/articles/traffic-multiplier-explained/` | knowledge | 机场流量倍率是什么 | 0.5x/1x/2x 扣流算例与自动测速组避坑 |
| 17 | `/articles/onetime-vs-monthly-strategy/` | knowledge | 一次性不限时流量包攻略 | ¥18 月付 vs ¥100 不限时盈亏平衡点测算 |
| 18 | `/articles/streaming-unlock-basics/` | knowledge | 流媒体解锁原理解析 | 原生 IP vs DNS 解锁边界与 4K 小时耗流预算 |
