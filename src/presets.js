/**
 * 背景 preset 配置
 * 每个 preset 定义了一组视觉参数，用于 Canvas 背景渲染和前端 UI 主题控制
 */
export const presets = {
  grassland: {
    name: '草原',
    gradientColors: ['#4a7c59', '#8fbc6b', '#c8e6a0'],
    particleColor: 'rgba(255, 255, 255, 0.6)',
    particleCount: 35,
    particleMinSize: 1,
    particleMaxSize: 3,
    particleSpeed: 0.3,
    particleShape: 'circle',
    particleDirection: 'float-right', // 整体向右微风
    fogOpacity: 0.05,
    fogColor: 'rgba(200, 230, 160, 0.15)',
    brightness: 1.0,
    ambientGlow: 'rgba(200, 230, 160, 0.08)',
    // UI Tokens - 适应浅色背景
    textColor: 'rgba(20, 40, 20, 0.9)',
    secondaryTextColor: 'rgba(20, 40, 20, 0.6)',
    borderColor: 'rgba(40, 80, 40, 0.15)',
    glassBg: 'rgba(255, 255, 255, 0.65)',
    glassBlur: '40px'
  },
  rainy_city: {
    name: '雨夜',
    gradientColors: ['#1a1f3d', '#2d3a5c', '#4a5a7a'],
    particleColor: 'rgba(180, 200, 230, 0.5)',
    particleCount: 0, // 彻底关闭旧版雨滴，交由 webgl-shader 实现
    particleMinSize: 1,
    particleMaxSize: 2,
    particleSpeed: 4.5,
    particleShape: 'line', // 线形雨滴
    particleDirection: 'down-left', // 斜向大雨
    fogOpacity: 0.15,
    fogColor: 'rgba(100, 120, 160, 0.2)',
    brightness: 0.6,
    ambientGlow: 'rgba(120, 140, 180, 0.06)',
    // UI Tokens - 适应暗色背景
    textColor: 'rgba(255, 255, 255, 0.88)',
    secondaryTextColor: 'rgba(255, 255, 255, 0.55)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    glassBg: 'rgba(20, 20, 30, 0.65)',
    glassBlur: '48px'
  },
  forest: {
    name: '森林',
    gradientColors: ['#1a2e1a', '#2d4a2d', '#3d5c3d'],
    particleColor: 'rgba(180, 220, 180, 0.4)',
    particleCount: 25,
    particleMinSize: 1,
    particleMaxSize: 4,
    particleSpeed: 0.15,
    particleShape: 'circle',
    particleDirection: 'float', // 缓慢漂浮
    fogOpacity: 0.12,
    fogColor: 'rgba(60, 100, 60, 0.2)',
    brightness: 0.75,
    ambientGlow: 'rgba(80, 120, 80, 0.08)',
    // UI Tokens - 适应暗色背景
    textColor: 'rgba(230, 255, 230, 0.9)',
    secondaryTextColor: 'rgba(230, 255, 230, 0.5)',
    borderColor: 'rgba(100, 180, 100, 0.15)',
    glassBg: 'rgba(10, 20, 10, 0.7)',
    glassBlur: '40px'
  },
  ocean: {
    name: '海边',
    gradientColors: ['#0d3b66', '#1a6fa0', '#5aafcc'],
    particleColor: 'rgba(255, 255, 255, 0.35)',
    particleCount: 30,
    particleMinSize: 1,
    particleMaxSize: 3,
    particleSpeed: 0.4,
    particleShape: 'circle',
    particleDirection: 'wobble', // 水下摇摆感
    fogOpacity: 0.06,
    fogColor: 'rgba(90, 175, 204, 0.12)',
    brightness: 0.9,
    ambientGlow: 'rgba(90, 175, 204, 0.1)',
    // UI Tokens - 中等亮度背景
    textColor: 'rgba(255, 255, 255, 0.95)',
    secondaryTextColor: 'rgba(255, 255, 255, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    glassBg: 'rgba(10, 40, 80, 0.55)',
    glassBlur: '45px'
  },
  sunset_field: {
    name: '黄昏',
    gradientColors: ['#8b3a1a', '#cc6633', '#f0a050'],
    particleColor: 'rgba(255, 220, 140, 0.6)',
    particleCount: 30,
    particleMinSize: 2,
    particleMaxSize: 5,
    particleSpeed: 0.25,
    particleShape: 'circle',
    particleDirection: 'float-up', // 向上升起的尘埃感
    fogOpacity: 0.08,
    fogColor: 'rgba(240, 160, 80, 0.15)',
    brightness: 0.85,
    ambientGlow: 'rgba(240, 180, 100, 0.12)',
    // UI Tokens - 偏亮/暖色，文字用深暖色
    textColor: 'rgba(60, 20, 10, 0.9)',
    secondaryTextColor: 'rgba(60, 20, 10, 0.6)',
    borderColor: 'rgba(100, 40, 20, 0.15)',
    glassBg: 'rgba(255, 200, 150, 0.45)',
    glassBlur: '40px'
  },
  night_room: {
    name: '静夜室内',
    gradientColors: ['#0f0f1a', '#1a1a2e', '#252540'],
    particleColor: 'rgba(255, 200, 100, 0.2)',
    particleCount: 15,
    particleMinSize: 2,
    particleMaxSize: 6,
    particleSpeed: 0.08,
    particleShape: 'circle',
    particleDirection: 'still', // 极缓飘动
    fogOpacity: 0.03,
    fogColor: 'rgba(40, 40, 70, 0.1)',
    brightness: 0.45,
    ambientGlow: 'rgba(255, 200, 100, 0.04)',
    // UI Tokens
    textColor: 'rgba(255, 240, 220, 0.85)',
    secondaryTextColor: 'rgba(255, 240, 220, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    glassBg: 'rgba(0, 0, 0, 0.7)',
    glassBlur: '50px'
  },
  snow: {
    name: '雪天',
    gradientColors: ['#b0c4d8', '#d0dde8', '#e8eff5'],
    particleColor: 'rgba(255, 255, 255, 0.8)',
    particleCount: 90,
    particleMinSize: 2,
    particleMaxSize: 5,
    particleSpeed: 0.8,
    particleShape: 'circle',
    particleDirection: 'snow', // 摇摆雪花下落
    fogOpacity: 0.18,
    fogColor: 'rgba(220, 230, 240, 0.25)',
    brightness: 0.95,
    ambientGlow: 'rgba(200, 215, 230, 0.1)',
    // UI Tokens - 极浅背景
    textColor: 'rgba(40, 50, 60, 0.9)',
    secondaryTextColor: 'rgba(40, 50, 60, 0.65)',
    borderColor: 'rgba(100, 120, 140, 0.2)',
    glassBg: 'rgba(255, 255, 255, 0.75)',
    glassBlur: '36px'
  },
  dreamy: {
    name: '梦幻',
    gradientColors: ['#2a1a4a', '#4a2a6a', '#7a4a9a'],
    particleColor: 'rgba(220, 180, 255, 0.45)',
    particleCount: 40,
    particleMinSize: 2,
    particleMaxSize: 7,
    particleSpeed: 0.12,
    particleShape: 'circle',
    particleDirection: 'wobble',
    fogOpacity: 0.1,
    fogColor: 'rgba(150, 100, 200, 0.15)',
    brightness: 0.7,
    ambientGlow: 'rgba(180, 140, 220, 0.1)',
    // UI Tokens
    textColor: 'rgba(240, 220, 255, 0.9)',
    secondaryTextColor: 'rgba(240, 220, 255, 0.6)',
    borderColor: 'rgba(200, 150, 255, 0.2)',
    glassBg: 'rgba(30, 10, 50, 0.65)',
    glassBlur: '48px'
  },
};

export const presetKeys = Object.keys(presets);
