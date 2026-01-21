/**
 * 首页 - 品牌展示 + 开始入口
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../src/constants/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const handleStart = () => {
    router.push('/input');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo/品牌区域 */}
        <View style={styles.brandSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>命</Text>
          </View>
          <Text style={styles.title}>{t('home.title')}</Text>
          <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
        </View>

        {/* 描述区域 */}
        <View style={styles.descriptionSection}>
          <Text style={styles.description}>{t('home.description')}</Text>
        </View>

        {/* 功能特点 */}
        <View style={styles.featuresSection}>
          <FeatureItem icon="☯" text="八字命盤分析" />
          <FeatureItem icon="✨" text="AI智能解讀" />
          <FeatureItem icon="🎯" text="運勢指引" />
        </View>

        {/* 开始按钮 */}
        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>{t('home.startButton')}</Text>
        </TouchableOpacity>

        {/* 底部免责 */}
        <Text style={styles.disclaimer}>僅供參考，命運掌握在自己手中</Text>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.lg,
  },
  logoText: {
    fontSize: 48,
    color: Colors.textOnPrimary,
    fontWeight: 'bold',
  },
  title: {
    fontSize: Typography.fontSize.title,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.lg,
    color: Colors.textSecondary,
  },
  descriptionSection: {
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  description: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.md * Typography.lineHeight.relaxed,
  },
  featuresSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  featureItem: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  featureText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  startButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    ...Shadows.md,
    minWidth: width * 0.6,
    alignItems: 'center',
  },
  startButtonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
  disclaimer: {
    marginTop: Spacing.xl,
    fontSize: Typography.fontSize.xs,
    color: Colors.textLight,
  },
});
