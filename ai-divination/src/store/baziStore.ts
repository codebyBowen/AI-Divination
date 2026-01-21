/**
 * 命盘状态管理
 * 会话级状态，不持久化
 */

import { create } from 'zustand';
import type { BirthInfo, BaziChart, AIReading, ChatMessage } from '../types/bazi';
import { calculateBaziChart, formatBaziForAI } from '../services/bazi';

export interface BaziState {
  // 出生信息
  birthInfo: BirthInfo | null;

  // 计算后的命盘
  chart: BaziChart | null;

  // AI解读
  reading: AIReading | null;

  // 对话历史
  chatHistory: ChatMessage[];

  // 加载状态
  isCalculating: boolean;
  isLoadingReading: boolean;

  // Actions
  setBirthInfo: (info: BirthInfo) => void;
  calculateChart: () => void;
  setReading: (reading: AIReading) => void;
  updateReadingSummary: (summary: string) => void;
  updateFullReading: (fullReading: string) => void;
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
  setCalculating: (isCalculating: boolean) => void;
  setLoadingReading: (isLoading: boolean) => void;
  reset: () => void;
  getFormattedBazi: () => string | null;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useBaziStore = create<BaziState>((set, get) => ({
  birthInfo: null,
  chart: null,
  reading: null,
  chatHistory: [],
  isCalculating: false,
  isLoadingReading: false,

  setBirthInfo: (info: BirthInfo) => {
    set({ birthInfo: info });
  },

  calculateChart: () => {
    const { birthInfo } = get();
    if (!birthInfo) return;

    set({ isCalculating: true });
    try {
      const chart = calculateBaziChart(birthInfo);
      set({ chart, isCalculating: false });
    } catch (error) {
      console.error('计算命盘失败:', error);
      set({ isCalculating: false });
    }
  },

  setReading: (reading: AIReading) => {
    set({ reading });
  },

  updateReadingSummary: (summary: string) => {
    const { reading } = get();
    if (reading) {
      set({ reading: { ...reading, summary } });
    } else {
      set({
        reading: {
          id: generateId(),
          timestamp: Date.now(),
          summary,
        },
      });
    }
  },

  updateFullReading: (fullReading: string) => {
    const { reading } = get();
    if (reading) {
      set({ reading: { ...reading, fullReading } });
    } else {
      set({
        reading: {
          id: generateId(),
          timestamp: Date.now(),
          summary: '',
          fullReading,
        },
      });
    }
  },

  addChatMessage: (message) => {
    const newMessage: ChatMessage = {
      ...message,
      id: generateId(),
      timestamp: Date.now(),
    };
    set((state) => ({
      chatHistory: [...state.chatHistory, newMessage],
    }));
  },

  clearChat: () => {
    set({ chatHistory: [] });
  },

  setCalculating: (isCalculating: boolean) => {
    set({ isCalculating });
  },

  setLoadingReading: (isLoading: boolean) => {
    set({ isLoadingReading: isLoading });
  },

  reset: () => {
    set({
      birthInfo: null,
      chart: null,
      reading: null,
      chatHistory: [],
      isCalculating: false,
      isLoadingReading: false,
    });
  },

  getFormattedBazi: () => {
    const { chart } = get();
    if (!chart) return null;
    return formatBaziForAI(chart);
  },
}));
