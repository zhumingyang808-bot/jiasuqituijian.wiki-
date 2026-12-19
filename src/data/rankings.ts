/**
 * 全站固定编辑推荐顺序：
 * - 1–6 名严格按站长确认名单固定：快狸、极连云、光年梯、大佬云、光速云、暮光加速
 * - 7–30 名按 SHA-256("jiasuqituijian.wiki:" + brandId) 一次性确定并固化，后续构建保持不变
 */
export const RANKED_BRAND_IDS: readonly string[] = [
  'kuaili',
  'jilianyun',
  'guangnianti',
  'dalaoyun',
  'guangsuyun',
  'muguangjiasu',
  'tiziyun',
  'shenxingjiasu',
  'lingmao',
  'langwang',
  'ermaoyun',
  'liulianyun',
  'xingdaomeng',
  'feimao',
  'feiv',
  'weifeng',
  'zhuguangyun',
  'kuajie',
  'u1s1',
  'wuyoulianjie',
  'sujie',
  'weituyun',
  'shandianshu',
  'yinxingren',
  'yunjiexian',
  'quanqiuyun',
  'lingdongyun',
  'huanqiuti',
  'edgenova',
  'shanyue',
] as const;

export const TOP_SIX_IDS: readonly string[] = RANKED_BRAND_IDS.slice(0, 6);

export function getBrandRank(brandId: string): number {
  const idx = RANKED_BRAND_IDS.indexOf(brandId);
  return idx === -1 ? 999 : idx + 1;
}
