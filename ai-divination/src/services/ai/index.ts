/**
 * AI解读服务
 * 封装DeepSeek API调用
 */

import type { ChatMessage, BaziChart } from '../../types/bazi';
import { formatBaziForAI } from '../bazi';

// API配置
const API_ENDPOINT = 'https://api.deepseek.com/v1/chat/completions';
const MODEL = 'deepseek-chat';

// System Prompt - 命理师角色设定
const SYSTEM_PROMPT = `你是一位专业的八字命理师，精通中国传统命理学。你具有深厚的八字学理论功底，擅长解读命盘并给出实用的人生建议。

【解读要求】
1. 结构清晰：按照"命盘概述→性格特点→事业发展→财运分析→感情婚姻→健康提醒→流年运势→开运建议"的顺序进行解读
2. 语气温暖：用亲切、正向、鼓励性的语言，避免绝对化的负面断言
3. 内容专业：结合八字理论（日主强弱、十神、五行生克、大运流年）进行分析
4. 长度适中：首次完整解读控制在800-1200字
5. 互动引导：在解读末尾主动询问用户是否想深入了解某个方面

【注意事项】
- 避免使用"一定会"、"必然"等绝对化表述
- 对于敏感话题（健康、寿命等）要委婉表达
- 强调命理是参考，人生掌握在自己手中
- 每次回复末尾加上：「仅供参考，命运掌握在自己手中」

请基于用户提供的八字命盘进行专业解读。`;

// 简要解读的System Prompt（免费版本）
const SUMMARY_SYSTEM_PROMPT = `你是一位专业的八字命理师。请用简洁的语言（约200字）对用户的八字命盘进行概述，包括：
1. 日主特点（30字左右）
2. 整体运势概览（50字左右）
3. 最突出的一个优势（40字左右）
4. 当年运势提示（40字左右）
5. 引导语，鼓励用户查看完整解读（40字左右）

语气要温暖亲切，末尾加上「仅供参考」。`;

export interface AIServiceConfig {
  apiKey: string;
}

let config: AIServiceConfig | null = null;

/**
 * 初始化AI服务
 */
export function initAIService(apiKey: string): void {
  config = { apiKey };
}

/**
 * 检查API Key是否已配置
 */
export function isConfigured(): boolean {
  return config !== null && config.apiKey.length > 0;
}

/**
 * 调用DeepSeek API
 */
async function callAPI(
  messages: Array<{ role: string; content: string }>,
  stream: boolean = false
): Promise<string> {
  if (!config) {
    throw new Error('AI服务未初始化，请先调用 initAIService');
  }

  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API调用失败: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * 获取简要解读（免费版本）
 */
export async function getSummaryReading(chart: BaziChart): Promise<string> {
  const baziText = formatBaziForAI(chart);

  const messages = [
    { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
    { role: 'user', content: `请为以下命盘进行简要解读：\n\n${baziText}` },
  ];

  return callAPI(messages);
}

/**
 * 获取完整解读（付费版本）
 */
export async function getFullReading(chart: BaziChart): Promise<string> {
  const baziText = formatBaziForAI(chart);

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `请为以下命盘进行详细解读：\n\n${baziText}` },
  ];

  return callAPI(messages);
}

/**
 * 发送追问（保持对话上下文）
 */
export async function sendFollowUp(
  chart: BaziChart,
  history: ChatMessage[],
  question: string
): Promise<string> {
  const baziText = formatBaziForAI(chart);

  // 构建消息历史
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `用户的八字命盘信息：\n\n${baziText}` },
  ];

  // 添加历史对话
  history.forEach(msg => {
    if (msg.role !== 'system') {
      messages.push({ role: msg.role, content: msg.content });
    }
  });

  // 添加新问题
  messages.push({ role: 'user', content: question });

  return callAPI(messages);
}

/**
 * 流式获取解读（打字机效果）
 */
export async function getStreamReading(
  chart: BaziChart,
  onChunk: (text: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): Promise<void> {
  if (!config) {
    onError(new Error('AI服务未初始化'));
    return;
  }

  const baziText = formatBaziForAI(chart);

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `请为以下命盘进行详细解读：\n\n${baziText}` },
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`API调用失败: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法获取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        onComplete();
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            onComplete();
            return;
          }
          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content;
            if (content) {
              onChunk(content);
            }
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}

export default {
  initAIService,
  isConfigured,
  getSummaryReading,
  getFullReading,
  sendFollowUp,
  getStreamReading,
};
