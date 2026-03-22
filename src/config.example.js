/**
 * AI 分析器配置示例文件 (Phase 3-2)
 *
 * 使用方式：
 *   cp src/config.example.js src/config.js
 *   然后在 config.js 里填写真实 API Key
 *
 * config.js 已加入 .gitignore，不会被提交。
 */
export const AI_CONFIG = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  apiKey: 'sk-YOUR_API_KEY_HERE',
  model: 'gpt-4o-mini',
  timeoutMs: 8000,
};
