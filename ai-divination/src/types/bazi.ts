/**
 * 八字命理相关类型定义
 */

// 天干
export type TianGan = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';

// 地支
export type DiZhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

// 五行
export type WuXing = '金' | '木' | '水' | '火' | '土';

// 十神
export type ShiShen = '比肩' | '劫财' | '食神' | '伤官' | '偏财' | '正财' | '七杀' | '正官' | '偏印' | '正印';

// 性别
export type Gender = 'male' | 'female';

// 日历类型
export type CalendarType = 'solar' | 'lunar';

// 单柱信息
export interface Pillar {
  tianGan: string;       // 天干
  diZhi: string;         // 地支
  ganWuXing: string;     // 天干五行
  zhiWuXing: string;     // 地支五行
  naYin: string;         // 纳音
  shiShen?: string;      // 十神（相对于日干）
}

// 四柱
export interface FourPillars {
  year: Pillar;   // 年柱
  month: Pillar;  // 月柱
  day: Pillar;    // 日柱
  hour: Pillar;   // 时柱
}

// 五行统计
export interface WuXingCount {
  metal: number;   // 金
  wood: number;    // 木
  water: number;   // 水
  fire: number;    // 火
  earth: number;   // 土
}

// 大运信息
export interface DaYun {
  index: number;        // 序号
  startAge: number;     // 起运年龄
  startYear: number;    // 起运年份
  tianGan: string;      // 天干
  diZhi: string;        // 地支
}

// 流年信息
export interface LiuNian {
  year: number;         // 年份
  tianGan: string;      // 天干
  diZhi: string;        // 地支
  age: number;          // 虚岁
}

// 出生信息输入
export interface BirthInfo {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: Gender;
  calendarType: CalendarType;
  isLeapMonth?: boolean;  // 农历闰月
}

// 完整命盘数据
export interface BaziChart {
  // 基本信息
  birthInfo: BirthInfo;
  solarDate: string;       // 阳历日期字符串
  lunarDate: string;       // 农历日期字符串

  // 四柱
  fourPillars: FourPillars;

  // 日主信息
  dayMaster: {
    tianGan: string;       // 日干
    wuXing: string;        // 日干五行
  };

  // 五行统计
  wuXingCount: WuXingCount;
  wuXingLack: string[];    // 缺少的五行

  // 十神
  shiShenMap: {
    year: string;
    month: string;
    hour: string;
  };

  // 大运
  daYunList: DaYun[];
  startDaYunAge: number;   // 起运年龄

  // 流年
  liuNianList: LiuNian[];

  // 其他
  zodiac: string;          // 生肖
  constellation: string;   // 星座
}

// AI解读结果
export interface AIReading {
  id: string;
  timestamp: number;
  summary: string;         // 简要概述（免费部分）
  fullReading?: string;    // 完整解读（付费部分）
  sections?: {
    personality?: string;  // 性格分析
    career?: string;       // 事业运
    wealth?: string;       // 财运
    love?: string;         // 感情运
    health?: string;       // 健康
    yearFortune?: string;  // 流年运势
    advice?: string;       // 开运建议
  };
}

// 对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}
