export interface AffiliateEntry {
  brandId: string;
  url: string;
  inviteCode: string;
  protocol: 'https' | 'http';
  note?: string;
}

export const AFFILIATE_REL = 'sponsored nofollow noopener noreferrer' as const;
export const AFFILIATE_TARGET = '_blank' as const;

export const AFFILIATE_LINKS: Record<string, AffiliateEntry> = {
  kuaili: {
    brandId: 'kuaili',
    url: 'https://aolaiyun01.kuailiaff.com/#/?code=OYKzjZdm',
    inviteCode: 'OYKzjZdm',
    protocol: 'https',
  },
  jilianyun: {
    brandId: 'jilianyun',
    url: 'https://haozevpn02.jlyvipaff.com/#/?code=PeduYWnr',
    inviteCode: 'PeduYWnr',
    protocol: 'https',
  },
  guangnianti: {
    brandId: 'guangnianti',
    url: 'https://1579.gntaff.com/#/?code=PzvG9uPl',
    inviteCode: 'PzvG9uPl',
    protocol: 'https',
  },
  dalaoyun: {
    brandId: 'dalaoyun',
    url: 'https://liu01.dalaoyunaff.com/#/?code=2t5G89x2',
    inviteCode: '2t5G89x2',
    protocol: 'https',
  },
  guangsuyun: {
    brandId: 'guangsuyun',
    url: 'https://mdlky.gsyaff.com/#/?code=vEef8x6o',
    inviteCode: 'vEef8x6o',
    protocol: 'https',
  },
  muguangjiasu: {
    brandId: 'muguangjiasu',
    url: 'https://varnexa.twilightaff.com/#/?code=hQ6chyv1',
    inviteCode: 'hQ6chyv1',
    protocol: 'https',
  },
  edgenova: {
    brandId: 'edgenova',
    url: 'https://everett7623.edgenovaaff.cc/#/register?code=tT3McfnN',
    inviteCode: 'tT3McfnN',
    protocol: 'https',
  },
  sujie: {
    brandId: 'sujie',
    url: 'https://lqy001.speedworldaff.com/#/?code=ysM6ozIh',
    inviteCode: 'ysM6ozIh',
    protocol: 'https',
  },
  liulianyun: {
    brandId: 'liulianyun',
    url: 'http://853vip01.liulianyunaff.com/#/?code=3fXIMN8g',
    inviteCode: '3fXIMN8g',
    protocol: 'http',
    note: '原始资料为 HTTP 协议，严格保留原协议',
  },
  xingdaomeng: {
    brandId: 'xingdaomeng',
    url: 'https://kfccbb.xingdaomeng.com/#/?code=lzOA8uny',
    inviteCode: 'lzOA8uny',
    protocol: 'https',
  },
  weituyun: {
    brandId: 'weituyun',
    url: 'https://fast.v2yunvipaff.com/#/?code=NGLIDY3a',
    inviteCode: 'NGLIDY3a',
    protocol: 'https',
  },
  weifeng: {
    brandId: 'weifeng',
    url: 'https://edp01.breezenetaff.com/#/?code=BqigAVZu',
    inviteCode: 'BqigAVZu',
    protocol: 'https',
  },
  feimao: {
    brandId: 'feimao',
    url: 'https://flycat1.flycatvipaff.cc//#/?code=8WRuZkm8',
    inviteCode: '8WRuZkm8',
    protocol: 'https',
    note: '原始资料保留双斜杠 //#/',
  },
  u1s1: {
    brandId: 'u1s1',
    url: 'https://pkdj7.vipaff.cc/#/?code=WmE30CMh',
    inviteCode: 'WmE30CMh',
    protocol: 'https',
  },
  ermaoyun: {
    brandId: 'ermaoyun',
    url: 'https://vip.ermaoaff.com/#/?code=O5q9z8Tf',
    inviteCode: 'O5q9z8Tf',
    protocol: 'https',
  },
  shanyue: {
    brandId: 'shanyue',
    url: 'https://jielun0227.flashleapaff.com/#/?code=uyTPETiU',
    inviteCode: 'uyTPETiU',
    protocol: 'https',
  },
  zhuguangyun: {
    brandId: 'zhuguangyun',
    url: 'https://yp76688.kosingaff.com/#/register?code=KJxZyDig',
    inviteCode: 'KJxZyDig',
    protocol: 'https',
  },
  wuyoulianjie: {
    brandId: 'wuyoulianjie',
    url: 'https://vip02.worryfreeaff.com/#/?code=Ru9k7ocm',
    inviteCode: 'Ru9k7ocm',
    protocol: 'https',
  },
  lingmao: {
    brandId: 'lingmao',
    url: 'https://kuaili080.civetaff.com/#/?code=uGNaHzV7',
    inviteCode: 'uGNaHzV7',
    protocol: 'https',
  },
  kuajie: {
    brandId: 'kuajie',
    url: 'https://vip02.kuajieaff.com/#/?code=dLp6LdHw',
    inviteCode: 'dLp6LdHw',
    protocol: 'https',
  },
  feiv: {
    brandId: 'feiv',
    url: 'https://varnexa.flyvaff.com/#/?code=CRqkWKf1',
    inviteCode: 'CRqkWKf1',
    protocol: 'https',
  },
  tiziyun: {
    brandId: 'tiziyun',
    url: 'https://varnexa.ladderaff.com/#/?code=TrwseiPX',
    inviteCode: 'TrwseiPX',
    protocol: 'https',
  },
  langwang: {
    brandId: 'langwang',
    url: 'https://varnexa.wavenetaff.com/#/?code=EtUa3dVc',
    inviteCode: 'EtUa3dVc',
    protocol: 'https',
  },
  lingdongyun: {
    brandId: 'lingdongyun',
    url: 'https://varnexa.lingdongaff.com/#/?code=PJmSsDfJ',
    inviteCode: 'PJmSsDfJ',
    protocol: 'https',
  },
  yinxingren: {
    brandId: 'yinxingren',
    url: 'https://varnexa.invisibleaff.com/#/?code=nLYV0HvD',
    inviteCode: 'nLYV0HvD',
    protocol: 'https',
  },
  shenxingjiasu: {
    brandId: 'shenxingjiasu',
    url: 'https://fugui0077.shenxingaff.com/#/?code=ah9JbqpX',
    inviteCode: 'ah9JbqpX',
    protocol: 'https',
  },
  huanqiuti: {
    brandId: 'huanqiuti',
    url: 'https://123pps01.huanqiutiaff.com/#/?code=ah9JbqpX',
    inviteCode: 'ah9JbqpX',
    protocol: 'https',
  },
  shandianshu: {
    brandId: 'shandianshu',
    url: 'https://eothvip01.shandianshuaff.com/#/?code=kfF5SFIV',
    inviteCode: 'kfF5SFIV',
    protocol: 'https',
  },
  yunjiexian: {
    brandId: 'yunjiexian',
    url: 'https://youxia01.yunjiexianaff.com/#/?code=EEtGfjWP',
    inviteCode: 'EEtGfjWP',
    protocol: 'https',
  },
  quanqiuyun: {
    brandId: 'quanqiuyun',
    url: 'https://sswdh.gcvipaff.com/#/?code=t8B4DkKZ',
    inviteCode: 't8B4DkKZ',
    protocol: 'https',
  },
};

export function getAffiliateEntry(brandId: string): AffiliateEntry {
  const entry = AFFILIATE_LINKS[brandId];
  if (!entry) {
    throw new Error(`Missing affiliate link for brandId: ${brandId}`);
  }
  return entry;
}
