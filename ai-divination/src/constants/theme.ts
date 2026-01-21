/**
 * 主题配置
 * 色调：紫色主色 + 米色背景 + 棕色文字
 * 风格：温暖、现代、有质感
 */

export const Colors = {
  // 主色调
  primary: '#7E57C2',        // 紫色主色
  primaryLight: '#B085F5',   // 浅紫色
  primaryDark: '#4D2C91',    // 深紫色

  // 背景色
  background: '#FDF6F0',     // 米色背景
  backgroundSecondary: '#FFF8F3',
  surface: '#FFFFFF',

  // 文字色
  textPrimary: '#4A3728',    // 棕色主文字
  textSecondary: '#7D6B5D',  // 浅棕色副文字
  textLight: '#A89888',      // 更浅的文字
  textOnPrimary: '#FFFFFF',  // 主色上的文字

  // 五行颜色
  wuXing: {
    metal: '#C0C0C0',   // 金 - 银色
    wood: '#228B22',    // 木 - 绿色
    water: '#1E90FF',   // 水 - 蓝色
    fire: '#FF4500',    // 火 - 红色
    earth: '#DAA520',   // 土 - 黄色
  },

  // 功能色
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // 边框和分割线
  border: '#E8DDD4',
  divider: '#F0E6DC',

  // 阴影
  shadow: 'rgba(74, 55, 40, 0.1)',

  // 遮罩
  overlay: 'rgba(0, 0, 0, 0.5)',
  paywall: 'rgba(253, 246, 240, 0.95)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  // 字体大小
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    title: 28,
    hero: 36,
  },
  // 字重
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  // 行高
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Shadows = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
};

// 导出默认主题
export const theme = {
  colors: Colors,
  spacing: Spacing,
  borderRadius: BorderRadius,
  typography: Typography,
  shadows: Shadows,
};

export default theme;
