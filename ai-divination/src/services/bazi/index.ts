/**
 * 八字计算服务
 * 使用 lunar-javascript 库计算八字命盘
 */

import { Solar, Lunar } from 'lunar-javascript';
import type {
  BirthInfo,
  BaziChart,
  FourPillars,
  Pillar,
  WuXingCount,
  DaYun,
  LiuNian,
} from '../../types/bazi';

// 五行名称映射
const WU_XING_MAP: Record<string, keyof WuXingCount> = {
  '金': 'metal',
  '木': 'wood',
  '水': 'water',
  '火': 'fire',
  '土': 'earth',
};

// 五行中文名
const WU_XING_NAMES: Record<keyof WuXingCount, string> = {
  metal: '金',
  wood: '木',
  water: '水',
  fire: '火',
  earth: '土',
};

// 星座计算
function getConstellation(month: number, day: number): string {
  const constellations = [
    { name: '摩羯座', end: { month: 1, day: 19 } },
    { name: '水瓶座', end: { month: 2, day: 18 } },
    { name: '双鱼座', end: { month: 3, day: 20 } },
    { name: '白羊座', end: { month: 4, day: 19 } },
    { name: '金牛座', end: { month: 5, day: 20 } },
    { name: '双子座', end: { month: 6, day: 21 } },
    { name: '巨蟹座', end: { month: 7, day: 22 } },
    { name: '狮子座', end: { month: 8, day: 22 } },
    { name: '处女座', end: { month: 9, day: 22 } },
    { name: '天秤座', end: { month: 10, day: 23 } },
    { name: '天蝎座', end: { month: 11, day: 22 } },
    { name: '射手座', end: { month: 12, day: 21 } },
    { name: '摩羯座', end: { month: 12, day: 31 } },
  ];

  for (const c of constellations) {
    if (month < c.end.month || (month === c.end.month && day <= c.end.day)) {
      return c.name;
    }
  }
  return '摩羯座';
}

/**
 * 计算八字命盘
 */
export function calculateBaziChart(birthInfo: BirthInfo): BaziChart {
  const { year, month, day, hour, minute, gender, calendarType, isLeapMonth } = birthInfo;

  // 根据日历类型获取日期对象
  let solar: InstanceType<typeof Solar>;
  let lunar: InstanceType<typeof Lunar>;

  if (calendarType === 'lunar') {
    // 农历输入
    lunar = Lunar.fromYmdHms(year, month, day, hour, minute, 0);
    if (isLeapMonth) {
      // 处理闰月
      lunar = Lunar.fromYmdHms(year, -month, day, hour, minute, 0);
    }
    solar = lunar.getSolar();
  } else {
    // 阳历输入
    solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    lunar = solar.getLunar();
  }

  // 获取八字对象
  const eightChar = lunar.getEightChar();

  // 构建四柱
  const fourPillars: FourPillars = {
    year: {
      tianGan: eightChar.getYearGan(),
      diZhi: eightChar.getYearZhi(),
      ganWuXing: eightChar.getYearWuXing().split('')[0],
      zhiWuXing: eightChar.getYearWuXing().split('')[1] || eightChar.getYearWuXing().split('')[0],
      naYin: eightChar.getYearNaYin(),
      shiShen: eightChar.getYearShiShenGan(),
    },
    month: {
      tianGan: eightChar.getMonthGan(),
      diZhi: eightChar.getMonthZhi(),
      ganWuXing: eightChar.getMonthWuXing().split('')[0],
      zhiWuXing: eightChar.getMonthWuXing().split('')[1] || eightChar.getMonthWuXing().split('')[0],
      naYin: eightChar.getMonthNaYin(),
      shiShen: eightChar.getMonthShiShenGan(),
    },
    day: {
      tianGan: eightChar.getDayGan(),
      diZhi: eightChar.getDayZhi(),
      ganWuXing: eightChar.getDayWuXing().split('')[0],
      zhiWuXing: eightChar.getDayWuXing().split('')[1] || eightChar.getDayWuXing().split('')[0],
      naYin: eightChar.getDayNaYin(),
    },
    hour: {
      tianGan: eightChar.getTimeGan(),
      diZhi: eightChar.getTimeZhi(),
      ganWuXing: eightChar.getTimeWuXing().split('')[0],
      zhiWuXing: eightChar.getTimeWuXing().split('')[1] || eightChar.getTimeWuXing().split('')[0],
      naYin: eightChar.getTimeNaYin(),
      shiShen: eightChar.getTimeShiShenGan(),
    },
  };

  // 统计五行
  const wuXingCount: WuXingCount = {
    metal: 0,
    wood: 0,
    water: 0,
    fire: 0,
    earth: 0,
  };

  // 统计八字中的五行
  const allWuXing = [
    fourPillars.year.ganWuXing,
    fourPillars.year.zhiWuXing,
    fourPillars.month.ganWuXing,
    fourPillars.month.zhiWuXing,
    fourPillars.day.ganWuXing,
    fourPillars.day.zhiWuXing,
    fourPillars.hour.ganWuXing,
    fourPillars.hour.zhiWuXing,
  ];

  allWuXing.forEach(wx => {
    const key = WU_XING_MAP[wx];
    if (key) {
      wuXingCount[key]++;
    }
  });

  // 计算缺少的五行
  const wuXingLack: string[] = [];
  Object.entries(wuXingCount).forEach(([key, count]) => {
    if (count === 0) {
      wuXingLack.push(WU_XING_NAMES[key as keyof WuXingCount]);
    }
  });

  // 获取大运 (1=男, 0=女)
  const genderNum = gender === 'male' ? 1 : 0;
  const yun = eightChar.getYun(genderNum);
  const daYunList: DaYun[] = [];

  const yunList = yun.getDaYun();
  yunList.forEach((dy: any, index: number) => {
    if (index === 0) return; // 跳过第一个（出生时的运）
    daYunList.push({
      index: index,
      startAge: dy.getStartAge(),
      startYear: dy.getStartYear(),
      tianGan: dy.getGanZhi().substring(0, 1),
      diZhi: dy.getGanZhi().substring(1, 2),
    });
  });

  // 获取流年（近10年）
  const currentYear = new Date().getFullYear();
  const liuNianList: LiuNian[] = [];
  const birthYear = solar.getYear();

  for (let y = currentYear; y < currentYear + 10; y++) {
    const yearLunar = Lunar.fromYmd(y, 1, 1);
    const yearGanZhi = yearLunar.getYearInGanZhi();
    liuNianList.push({
      year: y,
      tianGan: yearGanZhi.substring(0, 1),
      diZhi: yearGanZhi.substring(1, 2),
      age: y - birthYear + 1, // 虚岁
    });
  }

  // 构建完整命盘
  const chart: BaziChart = {
    birthInfo,
    solarDate: `${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 ${String(solar.getHour()).padStart(2, '0')}:${String(solar.getMinute()).padStart(2, '0')}`,
    lunarDate: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}时`,
    fourPillars,
    dayMaster: {
      tianGan: fourPillars.day.tianGan,
      wuXing: fourPillars.day.ganWuXing,
    },
    wuXingCount,
    wuXingLack,
    shiShenMap: {
      year: fourPillars.year.shiShen || '',
      month: fourPillars.month.shiShen || '',
      hour: fourPillars.hour.shiShen || '',
    },
    daYunList,
    startDaYunAge: yun.getStartYear() - birthYear,
    liuNianList,
    zodiac: lunar.getYearShengXiao(),
    constellation: getConstellation(solar.getMonth(), solar.getDay()),
  };

  return chart;
}

/**
 * 将命盘格式化为AI可读的纯文本
 */
export function formatBaziForAI(chart: BaziChart): string {
  const { fourPillars, dayMaster, wuXingCount, wuXingLack, shiShenMap, daYunList, liuNianList, zodiac, constellation } = chart;
  const genderText = chart.birthInfo.gender === 'male' ? '男' : '女';

  const lines = [
    `【基本信息】`,
    `性别：${genderText}`,
    `阳历：${chart.solarDate}`,
    `农历：${chart.lunarDate}`,
    `生肖：${zodiac}`,
    `星座：${constellation}`,
    ``,
    `【四柱八字】`,
    `年柱：${fourPillars.year.tianGan}${fourPillars.year.diZhi}（${fourPillars.year.naYin}）`,
    `月柱：${fourPillars.month.tianGan}${fourPillars.month.diZhi}（${fourPillars.month.naYin}）`,
    `日柱：${fourPillars.day.tianGan}${fourPillars.day.diZhi}（${fourPillars.day.naYin}）`,
    `时柱：${fourPillars.hour.tianGan}${fourPillars.hour.diZhi}（${fourPillars.hour.naYin}）`,
    ``,
    `【日主】`,
    `${dayMaster.tianGan}（${dayMaster.wuXing}）`,
    ``,
    `【十神】`,
    `年干十神：${shiShenMap.year}`,
    `月干十神：${shiShenMap.month}`,
    `时干十神：${shiShenMap.hour}`,
    ``,
    `【五行统计】`,
    `金：${wuXingCount.metal}个`,
    `木：${wuXingCount.wood}个`,
    `水：${wuXingCount.water}个`,
    `火：${wuXingCount.fire}个`,
    `土：${wuXingCount.earth}个`,
    wuXingLack.length > 0 ? `五行缺：${wuXingLack.join('、')}` : `五行齐全`,
    ``,
    `【大运】（${chart.startDaYunAge}岁起运）`,
    ...daYunList.slice(0, 8).map(dy => `${dy.startAge}岁起：${dy.tianGan}${dy.diZhi}`),
    ``,
    `【近十年流年】`,
    ...liuNianList.map(ln => `${ln.year}年（${ln.age}岁）：${ln.tianGan}${ln.diZhi}`),
  ];

  return lines.join('\n');
}

/**
 * 获取时辰列表（用于用户选择）
 */
export function getShiChenList(): Array<{ label: string; value: number; range: string }> {
  return [
    { label: '子时', value: 0, range: '23:00-01:00' },
    { label: '丑时', value: 2, range: '01:00-03:00' },
    { label: '寅时', value: 4, range: '03:00-05:00' },
    { label: '卯时', value: 6, range: '05:00-07:00' },
    { label: '辰时', value: 8, range: '07:00-09:00' },
    { label: '巳时', value: 10, range: '09:00-11:00' },
    { label: '午时', value: 12, range: '11:00-13:00' },
    { label: '未时', value: 14, range: '13:00-15:00' },
    { label: '申时', value: 16, range: '15:00-17:00' },
    { label: '酉时', value: 18, range: '17:00-19:00' },
    { label: '戌时', value: 20, range: '19:00-21:00' },
    { label: '亥时', value: 22, range: '21:00-23:00' },
  ];
}

export default {
  calculateBaziChart,
  formatBaziForAI,
  getShiChenList,
};
