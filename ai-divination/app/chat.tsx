/**
 * AI追问对话页面
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../src/constants/theme';
import { useBaziStore, useUserStore } from '../src/store';
import type { ChatMessage } from '../src/types/bazi';

export default function ChatScreen() {
  const { t } = useTranslation();
  const { chart, chatHistory, addChatMessage, reading } = useBaziStore();
  const { isPremium, checkPremiumStatus } = useUserStore();
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    // 检查是否有权限（付费用户或有免费次数）
    if (!checkPremiumStatus()) {
      alert('請購買會員解鎖無限追問功能');
      return;
    }

    const userMessage = inputText.trim();
    setInputText('');

    // 添加用户消息
    addChatMessage({
      role: 'user',
      content: userMessage,
    });

    setIsLoading(true);

    // 模拟AI回复
    setTimeout(() => {
      const aiResponse = generateMockResponse(userMessage, chart);
      addChatMessage({
        role: 'assistant',
        content: aiResponse,
      });
      setIsLoading(false);
    }, 1500);
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageContainer, isUser && styles.userMessageContainer]}>
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.messageText, isUser && styles.userMessageText]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  // 显示初始消息
  const getMessages = (): ChatMessage[] => {
    if (chatHistory.length === 0 && reading) {
      return [
        {
          id: 'initial',
          role: 'assistant',
          content: `根据您的八字命盘，我已经为您进行了初步分析。\n\n您可以问我关于命盘的任何问题，比如：\n• 我的事业运势如何？\n• 今年的感情运怎么样？\n• 有什么需要注意的健康问题？\n• 我适合从事什么行业？\n\n请随时提问，我会为您详细解答。`,
          timestamp: Date.now(),
        },
      ];
    }
    return chatHistory;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {/* 命盘简要信息 */}
        {chart && (
          <View style={styles.chartInfo}>
            <Text style={styles.chartInfoText}>
              {chart.fourPillars.year.tianGan}{chart.fourPillars.year.diZhi} {' '}
              {chart.fourPillars.month.tianGan}{chart.fourPillars.month.diZhi} {' '}
              {chart.fourPillars.day.tianGan}{chart.fourPillars.day.diZhi} {' '}
              {chart.fourPillars.hour.tianGan}{chart.fourPillars.hour.diZhi}
            </Text>
          </View>
        )}

        {/* 消息列表 */}
        <FlatList
          ref={flatListRef}
          data={getMessages()}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />

        {/* 加载指示 */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>AI正在思考...</Text>
          </View>
        )}

        {/* 输入区域 */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('result.askPlaceholder')}
            placeholderTextColor={Colors.textLight}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendButtonText}>{t('result.send')}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// 模拟AI回复
function generateMockResponse(question: string, chart: any): string {
  const keywords = question.toLowerCase();

  if (keywords.includes('事业') || keywords.includes('工作') || keywords.includes('career')) {
    return `根据您的八字命盘分析，您的日主${chart?.dayMaster?.tianGan || ''}属${chart?.dayMaster?.wuXing || ''}，在事业上有以下特点：\n\n1. 您天生具有领导才能，适合独立性强的工作\n2. 今年事业运势稳中有升，有贵人相助\n3. 下半年可能会有新的机会出现\n\n建议：把握当前稳定发展，不宜冒进。\n\n仅供参考，命运掌握在自己手中。`;
  }

  if (keywords.includes('感情') || keywords.includes('婚姻') || keywords.includes('爱情') || keywords.includes('love')) {
    return `从您的命盘来看，感情方面：\n\n1. 您重视感情中的精神交流\n2. 今年桃花运较旺，有望遇到心仪之人\n3. 已有伴侣的朋友，感情会更加稳固\n\n建议：保持真诚，用心经营感情。\n\n仅供参考，命运掌握在自己手中。`;
  }

  if (keywords.includes('财运') || keywords.includes('钱') || keywords.includes('money') || keywords.includes('wealth')) {
    return `您的财运分析如下：\n\n1. 您的命盘显示正财运较好，适合稳定收入\n2. 今年财运整体平稳，下半年有进财机会\n3. 偏财运一般，不宜投机\n\n建议：理财稳健为主，积少成多。\n\n仅供参考，命运掌握在自己手中。`;
  }

  if (keywords.includes('健康') || keywords.includes('身体') || keywords.includes('health')) {
    return `从五行角度分析您的健康：\n\n1. 您需要注意${chart?.wuXingLack?.length > 0 ? chart.wuXingLack.join('、') + '相关的器官' : '整体调养'}\n2. 今年宜多运动，保持良好作息\n3. 饮食上注意均衡，避免过度劳累\n\n建议：定期体检，预防为主。\n\n仅供参考，如有不适请就医。`;
  }

  return `感谢您的提问！\n\n根据您的八字命盘（${chart?.fourPillars?.year?.tianGan}${chart?.fourPillars?.year?.diZhi} ${chart?.fourPillars?.month?.tianGan}${chart?.fourPillars?.month?.diZhi} ${chart?.fourPillars?.day?.tianGan}${chart?.fourPillars?.day?.diZhi} ${chart?.fourPillars?.hour?.tianGan}${chart?.fourPillars?.hour?.diZhi}），我来为您解答：\n\n您的问题涉及到命理的多个方面。建议您可以具体问问关于事业、感情、财运或健康方面的问题，我会给您更详细的分析。\n\n仅供参考，命运掌握在自己手中。`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  chartInfo: {
    backgroundColor: Colors.surface,
    padding: Spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  chartInfoText: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  messagesList: {
    padding: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  messageContainer: {
    marginBottom: Spacing.md,
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  aiBubble: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.sm,
    ...Shadows.sm,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: BorderRadius.sm,
  },
  messageText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
  },
  userMessageText: {
    color: Colors.textOnPrimary,
  },
  loadingContainer: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    maxHeight: 100,
    marginRight: Spacing.sm,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: Colors.border,
  },
  sendButtonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
});
