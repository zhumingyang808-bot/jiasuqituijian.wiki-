export interface CategoryMeta {
  id: string;
  name: string;
  href: string;
  code: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'accelerator',
    name: '加速器推荐',
    href: '/accelerator/',
    code: 'SIG-01',
    description: '从预算、计费周期、线路结构到节点覆盖的完整加速器选型体系。',
  },
  {
    id: 'ranking',
    name: '加速器排行榜',
    href: '/ranking/',
    code: 'SIG-02',
    description: '30 家实录品牌固定顺序榜单，含月付、年付、一次性套餐同口径明细。',
  },
  {
    id: 'compare',
    name: '套餐对比',
    href: '/compare/',
    code: 'SIG-03',
    description: '多品牌实时横向对比器，按月付、年付折算与一次性总价分开核算。',
  },
  {
    id: 'brands',
    name: '品牌数据库',
    href: '/brands/',
    code: 'SIG-04',
    description: '30 家网络加速与机场服务完整档案，统一维护套餐、优惠码与官网入口。',
  },
  {
    id: 'reviews',
    name: '品牌评测',
    href: '/reviews/',
    code: 'SIG-05',
    description: '逐家拆解前六名重点品牌及全量 30 家品牌的套餐结构、适用场景与注意事项。',
  },
  {
    id: 'vpn',
    name: 'VPN 中心',
    href: '/vpn/',
    code: 'SIG-06',
    description: '深度区分传统商业 VPN 与代理机场架构，明确不同协议与隐私边界。',
  },
  {
    id: 'clients',
    name: '客户端百科',
    href: '/clients/',
    code: 'SIG-07',
    description: '覆盖 Windows、macOS、iOS、Android 与路由器的主流代理客户端与内核说明。',
  },
  {
    id: 'tutorials',
    name: '使用教程',
    href: '/tutorials/',
    code: 'SIG-08',
    description: '从订阅导入、节点测速、规则分流到多端同步的分步实操指南。',
  },
  {
    id: 'technology',
    name: '网络技术',
    href: '/technology/',
    code: 'SIG-09',
    description: '解析 IEPL/IPLC 专线、VLESS、Hysteria2、TUN 模式与 DNS 防泄漏机制。',
  },
  {
    id: 'troubleshoot',
    name: '故障排查',
    href: '/troubleshoot/',
    code: 'SIG-10',
    description: '针对订阅 403、节点超时、AI 地区拦截、局域网冲突等高频故障的诊断方案。',
  },
  {
    id: 'tools',
    name: '工具中心',
    href: '/tools/',
    code: 'SIG-11',
    description: '包含选型雷达、多品牌对比器、分周期成本计算器与六步网络诊断仪。',
  },
  {
    id: 'knowledge',
    name: '知识库',
    href: '/knowledge/',
    code: 'SIG-12',
    description: '面向长期搜索需求的独立网络加速知识文章与高频决策问答。',
  },
];

export const SCENARIO_HUBS = [
  {
    slug: 'cheap',
    href: '/cheap/',
    title: '便宜加速器推荐',
    badge: '预算优先 · ≤¥20/月',
    summary: '汇总月付 20 元以内及折后高性价比入门套餐，避开虚标流量与隐藏限制。',
  },
  {
    slug: 'stable',
    href: '/stable/',
    title: '稳定加速器推荐',
    badge: '专线与办公 · IEPL/IPLC',
    summary: '面向跨境办公、开发调试与晚高峰高频使用，重点核查专线架构与倍率规则。',
  },
  {
    slug: 'value',
    href: '/value/',
    title: '高性价比加速器',
    badge: '每 GB 单价核算',
    summary: '统一使用月付有效每 GB 成本公式横向排行，识别真正划算的均衡流量档位。',
  },
  {
    slug: 'monthly',
    href: '/monthly/',
    title: '月付加速器推荐',
    badge: '低风险灵活订阅',
    summary: '新手与短期需求首选月付方案，避免一次性预付长周期带来的锁定风险。',
  },
  {
    slug: 'unlimited',
    href: '/unlimited/',
    title: '不限时流量套餐',
    badge: '按量储备 · 不过期',
    summary: '汇总快狸狸王、光速云斯诺克、大佬云专线独享、极连云等一次性不限时流量包。',
  },
] as const;
