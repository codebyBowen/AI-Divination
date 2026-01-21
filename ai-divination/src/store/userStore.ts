/**
 * 用户状态管理
 * 使用Zustand + AsyncStorage持久化
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserState {
  // 会员状态
  isPremium: boolean;
  premiumExpiry: number | null;  // 过期时间戳

  // 免费次数
  freeReadingsLeft: number;

  // 用户偏好
  language: 'zh-TW' | 'zh-CN' | 'en';

  // Actions
  setPremium: (isPremium: boolean, expiry?: number) => void;
  useFreeReading: () => boolean;  // 使用一次免费机会，返回是否成功
  resetFreeReadings: () => void;
  setLanguage: (lang: 'zh-TW' | 'zh-CN' | 'en') => void;
  checkPremiumStatus: () => boolean;  // 检查会员是否有效
}

const INITIAL_FREE_READINGS = 1;  // 初始免费解读次数

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      isPremium: false,
      premiumExpiry: null,
      freeReadingsLeft: INITIAL_FREE_READINGS,
      language: 'zh-TW',

      setPremium: (isPremium: boolean, expiry?: number) => {
        set({
          isPremium,
          premiumExpiry: expiry || null,
        });
      },

      useFreeReading: () => {
        const { freeReadingsLeft } = get();
        if (freeReadingsLeft > 0) {
          set({ freeReadingsLeft: freeReadingsLeft - 1 });
          return true;
        }
        return false;
      },

      resetFreeReadings: () => {
        set({ freeReadingsLeft: INITIAL_FREE_READINGS });
      },

      setLanguage: (lang) => {
        set({ language: lang });
      },

      checkPremiumStatus: () => {
        const { isPremium, premiumExpiry } = get();
        if (!isPremium) return false;
        if (!premiumExpiry) return true;  // 永久会员

        const now = Date.now();
        if (now > premiumExpiry) {
          // 会员已过期
          set({ isPremium: false, premiumExpiry: null });
          return false;
        }
        return true;
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
