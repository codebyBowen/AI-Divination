/**
 * 命盘结果展示页面
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../src/constants/theme';
import { useBaziStore, useUserStore } from '../src/store';

// 五行颜色映射
const WU_XING_COLORS: Record<string, string> = {
  '金': Colors.wuXing.metal,
  '木': Colors.wuXing.wood,
  '水': Colors.wuXing.water,
  '火': Colors.wuXing.fire,
  '土': Colors.wuXing.earth,
};

export default function ResultScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { chart, reading, isLoadingReading, updateReadingSummary } = useBaziStore();
  const { isPremium, checkPremiumStatus } = useUserStore();
  const [showFullReading, setShowFullReading] = useState(false);

  useEffect(() => {
    // 模拟AI解读加载
    if (chart && !reading) {
      const timer = setTimeout(() => {
        // 模拟AI返回的简要解读
        updateReadingSummary(
          `您的日主为${chart.dayMaster.tianGan}${chart.dayMaster.wuXing}，` +
          `天生具有${chart.dayMaster.wuXing === '木' ? '仁慈宽厚' : chart.dayMaster.wuXing === '火' ? '热情开朗' : chart.dayMaster.wuXing === '土' ? '稳重踏实' : chart.dayMaster.wuXing === '金' ? '果断刚毅' : '智慧灵活'}的性格特质。` +
          `${new Date().getFullYear()}年整体运势平稳向上，` +
          `事业方面有贵人相助，财运渐入佳境。` +
          `建议把握当下机遇，稳步前行。\n\n` +
          `想了解更详细的命盘解读吗？点击下方查看完整分析。\n\n` +
          `仅供参考，命运掌握在自己手中。`
        );
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [chart, reading]);

  if (!chart) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>請先輸入生辰信息</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>返回</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleViewFullReading = () => {
    if (checkPremiumStatus()) {
      setShowFullReading(true);
    } else {
      // TODO: 显示付费墙
      alert('請購買會員解鎖完整解讀');
    }
  };

  const handleAskQuestion = () => {
    router.push('/chat');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* 基本信息 */}
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            {chart.solarDate} | {chart.zodiac} | {chart.constellation}
          </Text>
          <Text style={styles.lunarText}>{chart.lunarDate}</Text>
        </View>

        {/* 四柱命盘 */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>{t('result.chartTitle')}</Text>
          <View style={styles.pillarsContainer}>
            <PillarColumn
              label={t('result.yearPillar')}
              tianGan={chart.fourPillars.year.tianGan}
              diZhi={chart.fourPillars.year.diZhi}
              ganWuXing={chart.fourPillars.year.ganWuXing}
              zhiWuXing={chart.fourPillars.year.zhiWuXing}
              naYin={chart.fourPillars.year.naYin}
            />
            <PillarColumn
              label={t('result.monthPillar')}
              tianGan={chart.fourPillars.month.tianGan}
              diZhi={chart.fourPillars.month.diZhi}
              ganWuXing={chart.fourPillars.month.ganWuXing}
              zhiWuXing={chart.fourPillars.month.zhiWuXing}
              naYin={chart.fourPillars.month.naYin}
            />
            <PillarColumn
              label={t('result.dayPillar')}
              tianGan={chart.fourPillars.day.tianGan}
              diZhi={chart.fourPillars.day.diZhi}
              ganWuXing={chart.fourPillars.day.ganWuXing}
              zhiWuXing={chart.fourPillars.day.zhiWuXing}
              naYin={chart.fourPillars.day.naYin}
              isDayMaster
            />
            <PillarColumn
              label={t('result.hourPillar')}
              tianGan={chart.fourPillars.hour.tianGan}
              diZhi={chart.fourPillars.hour.diZhi}
              ganWuXing={chart.fourPillars.hour.ganWuXing}
              zhiWuXing={chart.fourPillars.hour.zhiWuXing}
              naYin={chart.fourPillars.hour.naYin}
            />
          </View>
        </View>

        {/* 五行分布 */}
        <View style={styles.wuXingCard}>
          <Text style={styles.cardTitle}>{t('result.wuXingTitle')}</Text>
          <View style={styles.wuXingContainer}>
            <WuXingItem label={t('result.metal')} count={chart.wuXingCount.metal} element="金" />
            <WuXingItem label={t('result.wood')} count={chart.wuXingCount.wood} element="木" />
            <WuXingItem label={t('result.water')} count={chart.wuXingCount.water} element="水" />
            <WuXingItem label={t('result.fire')} count={chart.wuXingCount.fire} element="火" />
            <WuXingItem label={t('result.earth')} count={chart.wuXingCount.earth} element="土" />
          </View>
          {chart.wuXingLack.length > 0 && (
            <Text style={styles.wuXingLack}>
              {t('result.lacking')}: {chart.wuXingLack.join('、')}
            </Text>
          )}
        </View>

        {/* AI解读 */}
        <View style={styles.readingCard}>
          <Text style={styles.cardTitle}>{t('result.readingTitle')}</Text>

          {!reading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>{t('result.loadingReading')}</Text>
            </View>
          ) : (
            <>
              <Text style={styles.readingText}>{reading.summary}</Text>

              {!showFullReading && (
                <TouchableOpacity
                  style={styles.fullReadingButton}
                  onPress={handleViewFullReading}
                >
                  <Text style={styles.fullReadingButtonText}>
                    🔓 {t('result.fullReading')}
                  </Text>
                </TouchableOpacity>
              )}

              {showFullReading && reading.fullReading && (
                <Text style={styles.readingText}>{reading.fullReading}</Text>
              )}
            </>
          )}
        </View>

        {/* 追问按钮 */}
        <TouchableOpacity style={styles.askButton} onPress={handleAskQuestion}>
          <Text style={styles.askButtonText}>{t('result.askQuestion')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// 柱子组件
function PillarColumn({
  label,
  tianGan,
  diZhi,
  ganWuXing,
  zhiWuXing,
  naYin,
  isDayMaster,
}: {
  label: string;
  tianGan: string;
  diZhi: string;
  ganWuXing: string;
  zhiWuXing: string;
  naYin: string;
  isDayMaster?: boolean;
}) {
  return (
    <View style={[styles.pillarColumn, isDayMaster && styles.dayMasterColumn]}>
      <Text style={styles.pillarLabel}>{label}</Text>
      <View style={[styles.ganBox, { backgroundColor: WU_XING_COLORS[ganWuXing] + '30' }]}>
        <Text style={[styles.ganText, { color: WU_XING_COLORS[ganWuXing] }]}>{tianGan}</Text>
      </View>
      <View style={[styles.zhiBox, { backgroundColor: WU_XING_COLORS[zhiWuXing] + '30' }]}>
        <Text style={[styles.zhiText, { color: WU_XING_COLORS[zhiWuXing] }]}>{diZhi}</Text>
      </View>
      <Text style={styles.naYinText}>{naYin}</Text>
    </View>
  );
}

// 五行项目组件
function WuXingItem({ label, count, element }: { label: string; count: number; element: string }) {
  const color = WU_XING_COLORS[element];
  return (
    <View style={styles.wuXingItem}>
      <View style={[styles.wuXingDot, { backgroundColor: color }]} />
      <Text style={styles.wuXingLabel}>{label}</Text>
      <Text style={[styles.wuXingCount, { color }]}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  backButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.fontSize.md,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  infoText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  lunarText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  pillarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  pillarColumn: {
    alignItems: 'center',
    padding: Spacing.sm,
  },
  dayMasterColumn: {
    backgroundColor: Colors.primaryLight + '10',
    borderRadius: BorderRadius.md,
  },
  pillarLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  ganBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  ganText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  zhiBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  zhiText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  naYinText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textLight,
    textAlign: 'center',
  },
  wuXingCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  wuXingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  wuXingItem: {
    alignItems: 'center',
  },
  wuXingDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginBottom: Spacing.xs,
  },
  wuXingLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  wuXingCount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  wuXingLack: {
    marginTop: Spacing.md,
    textAlign: 'center',
    fontSize: Typography.fontSize.sm,
    color: Colors.warning,
  },
  readingCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  readingText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.relaxed,
  },
  fullReadingButton: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primaryLight + '20',
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  fullReadingButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.semibold,
  },
  askButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  askButtonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
});
