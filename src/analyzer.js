/**
 * 本地语义分析器 (Phase 3-1)
 *
 * 函数契约与后续 AI 版本保持一致：
 *   analyze(text) → { scene: string|null, confidence: number, keywords: string[] }
 *
 * Phase 3-2 替换时，只需将此文件替换为 AI 调用实现，其余文件无需改动。
 */

// 分析窗口：取最近 N 个字符
const ANALYSIS_WINDOW = 300;

// 关键词字典：每个词映射到一个 scene key
const KEYWORD_MAP = [
  // grassland
  { keywords: ['草原', '草地', '田野', '奔跑', '风中', '绿意', '牧场', '青草', '草坡', '旷野'], scene: 'grassland' },
  // forest
  { keywords: ['森林', '树木', '深林', '枝叶', '树影', '古树', '林间', '丛林', '树根', '林子'], scene: 'forest' },
  // ocean
  { keywords: ['海边', '大海', '海风', '海浪', '浪花', '沙滩', '潮水', '海岸', '波浪', '蔚蓝'], scene: 'ocean' },
  // rainy_city
  { keywords: ['雨夜', '下雨', '细雨', '街灯', '公交站', '雨声', '雨水', '雨伞', '淅沥', '阴雨', '雨滴', '积水'], scene: 'rainy_city' },
  // sunset_field
  { keywords: ['黄昏', '夕阳', '日落', '余晖', '橙色', '落日', '暮色', '晚霞', '斜阳', '黄昏时分'], scene: 'sunset_field' },
  // snow
  { keywords: ['雪', '雪地', '冬天', '飘雪', '雪花', '白茫茫', '霜', '冰', '严冬', '大雪', '覆雪'], scene: 'snow' },
  // night_room
  { keywords: ['房间', '台灯', '深夜', '窗边', '书桌', '夜晚', '床头', '灯光', '室内', '凌晨', '孤灯', '夜里'], scene: 'night_room' },
  // dreamy
  { keywords: ['梦', '回忆', '朦胧', '幻想', '梦境', '虚幻', '幻觉', '恍惚', '飘渺', '如梦', '梦幻'], scene: 'dreamy' },
];

/**
 * 分析文本，返回最匹配的场景信息
 * @param {string} text
 * @returns {{ scene: string|null, confidence: number, keywords: string[] }}
 */
export function analyze(text) {
  if (!text || text.trim().length === 0) {
    return { scene: null, confidence: 0, keywords: [] };
  }

  // 取最近窗口的文本
  const window = text.slice(-ANALYSIS_WINDOW);

  // 统计各场景命中
  const scores = {};
  const hitKeywords = [];

  for (const entry of KEYWORD_MAP) {
    let hits = 0;
    for (const kw of entry.keywords) {
      if (window.includes(kw)) {
        hits++;
        hitKeywords.push(kw);
      }
    }
    if (hits > 0) {
      scores[entry.scene] = (scores[entry.scene] || 0) + hits;
    }
  }

  const scenes = Object.keys(scores);
  if (scenes.length === 0) {
    return { scene: null, confidence: 0, keywords: [] };
  }

  // 找到命中最多的场景
  const bestScene = scenes.reduce((a, b) => (scores[a] >= scores[b] ? a : b));
  const bestHits = scores[bestScene];

  // 置信度：命中数 / (分析窗口字数 / 30)，上限 1
  const denominator = Math.max(1, Math.floor(window.replace(/\s/g, '').length / 30));
  const confidence = Math.min(1, bestHits / denominator);

  return {
    scene: bestScene,
    confidence,
    keywords: hitKeywords,
  };
}
