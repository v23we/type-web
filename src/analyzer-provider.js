/**
 * 分析器 Provider (Phase 3-2)
 *
 * 统一的分析器调度层，支持三种模式：
 *   'local'  - 只用本地关键词分析器
 *   'ai'     - 只用 AI 分析器（失败则向上抛错）
 *   'auto'   - 先 AI，失败/置信度低则回退本地
 *
 * 默认模式为 'local'，防止 Spike 阶段意外消费 Token。
 *
 * 统一返回契约（扩展自 Phase 3-1）：
 *   { scene, confidence, keywords, mood?, weather?, timeOfDay?, intensity?, source }
 *   source: 'local' | 'ai' | 'fallback'
 */

import { analyze as localAnalyze } from './analyzer.js';
import { analyzeWithAI } from './ai-analyzer.js';

// AI 回退阈值：AI 置信度低于此值时触发回退（auto 模式）
const AI_FALLBACK_CONFIDENCE = 0.3;

class AnalyzerProvider {
  constructor() {
    this._mode = 'local'; // 默认本地模式
    this._lastSource = 'local';
    this.onSourceChange = null; // 外部可监听来源变化
  }

  /**
   * 获取当前模式
   * @returns {'local'|'ai'|'auto'}
   */
  get mode() {
    return this._mode;
  }

  /**
   * 设置分析模式
   * @param {'local'|'ai'|'auto'} mode
   */
  setMode(mode) {
    if (!['local', 'ai', 'auto'].includes(mode)) {
      console.warn(`[AnalyzerProvider] 未知模式: ${mode}，忽略`);
      return;
    }
    this._mode = mode;
    console.log(`[AnalyzerProvider] 模式切换为: ${mode}`);
  }

  /**
   * 分析文本，返回统一格式结果
   * @param {string} text
   * @returns {Promise<{scene:string|null, confidence:number, keywords:string[], source:string, [key:string]:any}>}
   */
  async analyze(text) {
    let result;

    if (this._mode === 'local') {
      result = { ...localAnalyze(text), source: 'local' };

    } else if (this._mode === 'ai') {
      // AI 模式：失败直接向上抛（调用方处理）
      const aiResult = await analyzeWithAI(text);
      result = { ...aiResult, source: 'ai' };

    } else {
      // auto 模式：先 AI，失败或置信度低则回退本地
      try {
        const aiResult = await analyzeWithAI(text);
        if (aiResult.confidence >= AI_FALLBACK_CONFIDENCE) {
          result = { ...aiResult, source: 'ai' };
        } else {
          console.warn(`[AnalyzerProvider] AI 置信度过低 (${aiResult.confidence})，回退本地`);
          const localResult = localAnalyze(text);
          result = { ...localResult, source: 'fallback' };
        }
      } catch (err) {
        console.warn(`[AnalyzerProvider] AI 分析失败，回退本地：`, err.message);
        const localResult = localAnalyze(text);
        result = { ...localResult, source: 'fallback' };
      }
    }

    // 来源变化时通知外部（用于调试面板更新）
    if (result.source !== this._lastSource) {
      this._lastSource = result.source;
    }
    if (this.onSourceChange) {
      this.onSourceChange(result.source, result);
    }

    return result;
  }

  /**
   * 获取上一次的来源
   */
  get lastSource() {
    return this._lastSource;
  }
}

// 导出单例
export const analyzerProvider = new AnalyzerProvider();
