/**
 * i18n 配置
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import zhTW from './locales/zh-TW';
import zhCN from './locales/zh-CN';
import en from './locales/en';

// 获取设备语言
const getDeviceLanguage = (): string => {
  const locale = Localization.getLocales()[0];
  if (!locale) return 'zh-TW';

  const { languageTag, languageCode } = locale;

  // 优先匹配完整的语言标签
  if (languageTag?.startsWith('zh-TW') || languageTag?.startsWith('zh-Hant')) {
    return 'zh-TW';
  }
  if (languageTag?.startsWith('zh-CN') || languageTag?.startsWith('zh-Hans')) {
    return 'zh-CN';
  }
  if (languageCode === 'zh') {
    return 'zh-TW'; // 默认繁体
  }
  if (languageCode === 'en') {
    return 'en';
  }

  return 'zh-TW'; // 默认繁体中文
};

const resources = {
  'zh-TW': { translation: zhTW },
  'zh-CN': { translation: zhCN },
  en: { translation: en },
};

i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: 'zh-TW',
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: 'v4',
});

export default i18n;

// 导出语言切换函数
export const changeLanguage = (lang: 'zh-TW' | 'zh-CN' | 'en') => {
  i18n.changeLanguage(lang);
};

// 导出支持的语言列表
export const supportedLanguages = [
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'zh-CN', name: '简体中文' },
  { code: 'en', name: 'English' },
];
