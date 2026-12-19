# INTERNAL-LINK-PLAN-V3｜五大内容集群语义内链架构方案

> 原则：按搜索意图与用户下一步真实需求组织上下文内链，核心页面 1–2 次点击可达，零孤立页、零机械堆砌。

## 一、全站四层内链流向

1. **第一层（首页 `/`）**：通过深空 Hero、选型雷达、Top 6 领奖台、五大核心集群导航条与 30 品牌目录，将权重与用户流精准分发至五大集群支柱与 30 家品牌档案。
2. **第二层（五大集群支柱页）**：
   - 加速器集群：`/accelerator/` ↔ `/articles/accelerator-buying-guide/` ↔ `/compare/` & `/tools/`
   - 机场集群：`/ranking/` ↔ `/brands/` ↔ `/reviews/` ↔ 5 大场景页（`/cheap/`、`/stable/`、`/value/`、`/monthly/`、`/unlimited/`）
   - 梯子集群：`/articles/tizi-recommendation-2027/` ↔ `/cheap/`、`/stable/`、`/monthly/`、`/articles/onetime-vs-monthly-strategy/`
   - VPN 集群：`/vpn/` ↔ `/articles/vpn-vs-airport-architecture/` ↔ `/articles/dns-leak-and-routing/` & `/articles/static-residential-ip-guide/`
   - 科学上网集群：`/articles/science-internet-guide-2027/` ↔ `/tutorials/` ↔ `/clients/` ↔ `/troubleshoot/` ↔ 全部客户端与排障文章
3. **第三层（30 家品牌独立档案 `/brands/[slug]/`）**：每家档案链接至同梯队 3 家对比品牌、`/ranking/`、`/compare/`、`/tools/#cost-calculator` 与 `/tutorials/`，形成“看完评测 → 比价算账 → 看教程上手”的完整闭环。
4. **第四层（深度知识与排障文章）**：正文上下文自然链接对应专题、计算工具与文中实提品牌档案，并通过 `relatedBrands` 与同分类 `延伸阅读` 保持双向可达。
