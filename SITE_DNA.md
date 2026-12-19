# SITE DNA｜加速器推荐（jiasuqituijian.wiki）

```yaml
design_version: 3
domain: "jiasuqituijian.wiki"
brand_name_zh: "加速器推荐"
theme_name: "高速信号实验室 · Signal Navigator"
primary_task: "按预算、月度流量、付款周期和使用场景，快速筛选并横向核算 30 家网络加速服务的真实每 GB 成本，直达品牌档案或官网入口"
unique_material: "30 家站长实测验证的品牌与套餐统一数据库（含快狸 8 档完整套餐矩阵与全站同口径计费引擎）+ 4 款纯前端可操作决策工具（选型雷达、多品牌横向对比器、分周期成本计算器、六步故障诊断仪）"
locked_constraints:
  - "前六名固定顺序：快狸、极连云、光年梯、大佬云、光速云、暮光加速"
  - "其余 24 家品牌按域名与品牌 ID 确定性哈希一次排序后锁定"
  - "快狸小狸套餐突出 8 折参考价 ¥17.60/月（优惠码 kl888）"
  - "套餐展示严格遵循：月付 → 年付 → 一次性"
  - "所有商业推广外链统一使用 target='_blank' rel='sponsored nofollow noopener noreferrer'"
  - "前台禁用未核实、未测试、商业指定顺序、非实测排名等标签"
rejected_directions:
  - "方向 A（通用两栏资讯博客）：首屏大图加最新文章流，弱化数据对比与工具决策，与本站工具化旗舰定位冲突"
  - "方向 B（深色赛博霓虹单页目录）：暗底强发光卡片堆叠，长时间阅读套餐与技术长文视觉疲劳，易与既有暗色机场站同构"
desktop_first_content: "左 7 右 5 高速信号实验室控制台：左侧为品牌坐标标识、主标题、数据实录仪表条与核心动作；右侧为原创三维信号路由拓扑（CN → IEPL/IPLC → HK/JP/SG/US）与快捷节点状态；紧接首屏下沿嵌入实时筛选条"
first_action_and_destination: "点击「启动选型雷达」滚动/进入 #radar 或 /compare/ 实时筛选，或点击「查看 Top 6 榜单」进入 /ranking/"
first_five_sections:
  - "01 高速信号导航台 Hero（3D 路由拓扑 + 实录数据指标）"
  - "02 实时选型雷达工作台（按预算/流量/周期/AI需求即时过滤 30 家品牌）"
  - "03 编辑推荐 Top 6 数据账本（含周期、流量、折后价与直达入口）"
  - "04 多品牌横向对比预览 + 场景决策矩阵（低预算/日常/AI/流媒体/不限时）"
  - "05 30 家品牌索引目录 + 深度评测/VPN/客户端/排障知识图谱"
navigation: "顶部单行实验室导航栏（首页、加速器推荐、排行榜、套餐对比、品牌库、评测、VPN、客户端、教程、工具、搜索），桌面支持键盘与清晰焦点，移动为全屏抽屉菜单"
main_content_format: "数据账本表格 + 交互式工具工作台 + Answer-First 深度长文"
mobile_first_two_screens:
  - "第 1 屏：精简实验室页眉 + H1 + 三步快捷决策入口（按预算/不限时/Top 6 直达）+ Top 3 紧凑价格条（省略大型 3D 拓扑以保障首屏效率）"
  - "第 2 屏：交互式选型雷达（纵向折叠控件）+ Top 6 完整品牌数据卡片"
palette_and_type: "极地白 #F4F7FA / 纯白 #FFFFFF / 深海蓝 #0B1B32 / 电光蓝 #0052CC / 活力橙 #C94700 / 冰川青 #007B8A；系统中文无衬线 + 等宽数字字体（tabular-nums）"
recognition_element: "精密实验室坐标标签（SIG-01 / NODE-HK）、1px 技术网格底纹、等宽价格账本对齐线与原创矢量三维信号拓扑图"
nearest_sites_and_evidence:
  - "未授权访问站长其他本地博客仓库；公开检索 5 个参考站（yongjichang.co/jichangmom.mom/jichangu.wiki/clashwiki.wiki/jichangl.world）在本次检索环境中均无公开收录摘要，已如实标记为跨站仅按本轮指令方向差异化规划，待站长提供历史截图后复核"
```

## 竞争对手参考方向与本站差异化策略

说明：本次通过公开检索尝试查看 `yongjichang.co/compare`、`jichangmom.mom/ranking/`、`jichangu.wiki/`、`clashwiki.wiki/airport/`、`jichangl.world/`，上述域名在当前公开索引中未返回可抓取摘要。遵循 V7.2 真实性规范，**不编造任何竞争对手的流量、点击量、收录数或页面截图**，仅依据本次指令明确的学习维度进行独立架构转化：

| 学习维度 | 借鉴思路 | 本站原创转化（高速信号实验室） |
|---|---|---|
| 横向比较（勇哥博客方向） | 多品牌同维度对照 | 构建 `/compare/` 实时多品牌对比器，强制分离月付、年付、一次性口径，自动核算有效每 GB 成本 |
| 多维排行与场景（机场妈妈方向） | 榜单与细分场景结合 | 构建 `/ranking/` 固定主榜 + `/cheap/`、`/stable/`、`/value/`、`/monthly/`、`/unlimited/` 独立意图专题 |
| 预算与需求分类（机场U百科方向） | 面向决策者的需求切分 | 首页第二屏直接嵌入「加速器选型雷达」，支持预算、月流量、周期与 AI/流媒体场景组合过滤 |
| 技术知识集群（Clash Wiki 方向） | 客户端与排障系统化 | 建立 `/clients/`、`/tutorials/`、`/technology/`、`/troubleshoot/` 与 `/knowledge/` 五大知识支柱，并配备互动排障仪 |
| 数据库导航（机场世界方向） | 完整品牌结构化检索 | 30 家品牌统一数据模型（`src/data/brands.ts` + `plans.ts` + `affiliate.ts`），驱动全站列表、对比器、计算器与独立档案 |
