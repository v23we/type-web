/**
 * AI 场景分析器 (Phase 3-2)
 *
 * 职责：
 * - 调用 OpenAI 兼容接口，将用户文本转换为结构化场景标签
 * - 对 AI 返回做严格校验，字段不合法时抛出错误（由 provider 捕获）
 * - 超时或网络错误时抛出错误（由 provider 捕获）
 *
 * 本模块不负责回退逻辑，回退由 analyzer-provider.js 处理。
 */

import { AI_CONFIG } from './config.js';
import { presetKeys } from './presets.js';

// AI 场景 System Prompt
const SYSTEM_PROMPT = `你是一个写作场景分析助手。
用户会提供一段写作文本，你需要分析该文本的环境/场景，并以 JSON 格式返回结果。

可选的场景值（scene）只能是以下之一：
grassland, forest, ocean, rainy_city, sunset_field, snow, night_room, dreamy

你必须严格按照以下 JSON 格式返回，不要包含任何解释、代码块标记或其他文字：
{
  "scene": "scene_key",
  "mood": "描述氛围的单一英文词，如 peaceful/melancholic/energetic/calm",
  "weather": "描述天气的单一英文词，如 clear/rainy/snowy/foggy/sunny",
  "timeOfDay": "描述时间的单一英文词，如 dawn/morning/afternoon/dusk/night",
  "intensity": 0.7,
  "confidence": 0.8,
  "keywords": ["触发判断的关键词1", "关键词2"]
}

规则：
1. scene 必须是上面列出的选项之一
2. confidence 是你对判断结果的置信度，0 到 1 的浮点数
3. intensity 是场景氛围强度，0 到 1 的浮点数
4. keywords 是你判断场景的依据关键词，不超过 5 个
5. 如果文本场景不明确，confidence 应低于 0.3
6. 只返回 JSON，不要有任何其他内容`;

/**
 * 严格校验 AI 返回的 JSON 数据
 * @param {any} data
 * @throws {Error} 字段不合法时抛出
 */
function validateResult(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('AI 返回不是对象');
  }
  if (!presetKeys.includes(data.scene)) {
    throw new Error(`AI 返回的 scene "${data.scene}" 不在有效 preset 列表中`);
  }
  if (typeof data.confidence !== 'number' || data.confidence < 0 || data.confidence > 1) {
    throw new Error(`AI 返回的 confidence "${data.confidence}" 不合法，应为 0–1 的数字`);
  }
  if (!Array.isArray(data.keywords)) {
    throw new Error('AI 返回的 keywords 不是数组');
  }
}

/**
 * 使用 AI 分析文本场景
 * @param {string} text
 * @returns {Promise<{scene:string, confidence:number, keywords:string[], mood?:string, weather?:string, timeOfDay?:string, intensity?:number}>}
 * @throws {Error} 调用失败或校验不通过时抛出
 */
export async function analyzeWithAI(text) {
  const { endpoint, apiKey, model, timeoutMs } = AI_CONFIG;

  if (!apiKey || apiKey.startsWith('sk-YOUR')) {
    throw new Error('AI_CONFIG.apiKey 未填写，请在 src/config.js 中配置');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `请分析以下写作段落的场景：\n\n${text.slice(-400)}` },
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`AI API 请求失败：${response.status} ${errText.slice(0, 100)}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('AI 返回内容为空');
  }

  let parsed;
  try {
    // 尝试从返回内容中提取 JSON（防止模型偶尔加了多余文字）
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('找不到 JSON block');
    parsed = JSON.parse(jsonMatch[0]);
  } catch (e) {
    throw new Error(`AI 返回 JSON 解析失败：${e.message}\n原始内容：${content.slice(0, 200)}`);
  }

  validateResult(parsed);
  return parsed;
}
