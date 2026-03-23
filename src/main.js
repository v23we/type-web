import './style.css';
import { BackgroundRenderer } from './background.js';
import { Editor } from './editor.js';
import { StatusBar } from './statusbar.js';
import { Toolbar } from './toolbar.js';
import { presets } from './presets.js';
import { analyzerProvider } from './analyzer-provider.js';
import { initDebugPanel } from './debug-panel.js';
import { normalizeMood } from './mood.js';

// 防切换节流：8 秒内最多切换一次大背景
const SWITCH_COOLDOWN_MS = 8000;
// 停止输入后 2 秒触发分析
const DEBOUNCE_MS = 2000;
// 置信度阈值：低于此值不切换
const CONFIDENCE_THRESHOLD = 0.05;

/**
 * 应用入口
 */
class App {
    constructor() {
        this.currentPresetKey = 'grassland';
        this.autoEnabled = true;
        this.locked = false;
        this._debounceTimer = null;
        this._lastSwitchTime = 0;

        this._initBackground();
        this._initEditor();
        this._initStatusBar();
        this._initToolbar();
        this._initDebugPanel();
    }

    _initBackground() {
        const canvas = document.getElementById('bg-canvas');
        this.bg = new BackgroundRenderer(canvas);
        this.bg.setPreset(this.currentPresetKey);
        this.bg.start();
    }

    _initEditor() {
        const editorEl = document.getElementById('editor');
        this.editor = new Editor(editorEl);

        this.editor.onWordCountChange = (count) => {
            this.statusBar.setWordCount(count);
        };

        // Phase 3-1/3-2: 文本变化时，debounce 2 秒后触发分析
        this.editor.onTextChange = (text) => {
            clearTimeout(this._debounceTimer);
            this._debounceTimer = setTimeout(() => {
                this._analyzeAndSync(text);
            }, DEBOUNCE_MS);
        };
    }

    _initStatusBar() {
        const statusEl = document.getElementById('status-bar');
        this.statusBar = new StatusBar(statusEl);
        this.statusBar.setScene(presets[this.currentPresetKey].name);
        this.statusBar.setMode(this.autoEnabled);
    }

    _initToolbar() {
        const toolbarEl = document.getElementById('toolbar');
        this.toolbar = new Toolbar(toolbarEl);

        this.toolbar.onToggleAuto = (enabled) => {
            this.autoEnabled = enabled;
            this.statusBar.setMode(enabled);
            if (!enabled) {
                this.statusBar.setAnalysisHint(null, null);
            }
        };

        this.toolbar.onToggleLock = (locked) => {
            this.locked = locked;
            this.statusBar.setLocked(locked);
        };

        this.toolbar.onSwitchPreset = (key) => {
            this._switchTo(key);
        };
    }

    _initDebugPanel() {
        // 仅在 URL 包含 ?debug=1 时激活
        const params = new URLSearchParams(window.location.search);
        if (params.get('debug') === '1') {
            initDebugPanel(analyzerProvider, this.statusBar);
        }

        // 提供给开发者测试使用：强制设置属于同一主题的情绪微调
        window.__setRainMood = (moodStr) => {
            // 允许直接传入明确的 mood 或者随意 keyword 进行 normalize 测试
            const targetMood = normalizeMood(moodStr) || moodStr;
            console.log(`[Debug] 强设雨夜氛围为: ${targetMood}`);
            if (this.currentPresetKey !== 'rainy_city') {
                this._switchTo('rainy_city');
            }
            setTimeout(() => {
                this.bg.modulateRainMood(targetMood);
            }, 100);
        };
    }

    /**
     * 分析文本并按规则决定是否切换背景（Phase 3-2: 改为 async）
     */
    async _analyzeAndSync(text) {
        let result;
        try {
            result = await analyzerProvider.analyze(text);
        } catch (err) {
            // AI 模式下调用失败（非 auto 模式，不自动回退）
            console.error('[App] 分析器出错：', err.message);
            this.statusBar.setAnalysisHint(`分析失败`, 'error');
            return;
        }

        // 无命中 → 清空提示，保留背景
        if (!result.scene || result.confidence < CONFIDENCE_THRESHOLD) {
            this.statusBar.setAnalysisHint(null, null);
            return;
        }

        // 显示识别提示（不受 locked / autoEnabled 影响）
        const hintWords = result.keywords.slice(0, 3).join('、');
        this.statusBar.setAnalysisHint(hintWords, result.source);

        // 联动已关闭或已锁定 → 不切换背景
        if (!this.autoEnabled || this.locked) return;

        // 场景未变 → 不切换
        if (result.scene === this.currentPresetKey) return;

        // 硬节流：8 秒内不重复切换
        const now = Date.now();
        if (now - this._lastSwitchTime < SWITCH_COOLDOWN_MS) return;

        // 所有条件均通过 → 触发切换或微调
        this._lastSwitchTime = now;

        // 【新增逻辑】如果是 rainy_city 且分析到有效情绪，则优先进行氛围微调，并不做主题硬切
        if (this.currentPresetKey === 'rainy_city') {
            const targetMood = normalizeMood(result.mood);
            if (targetMood) {
                this.bg.modulateRainMood(targetMood);
                this.statusBar.setAnalysisHint(
                    `雨夜氛围：${targetMood}`,
                    result.source,
                );
                return; // 阻断大主题切换
            }
        }

        this._switchTo(result.scene);
    }

    _switchTo(presetKey) {
        if (presetKey === this.currentPresetKey) return;
        this.currentPresetKey = presetKey;
        this.bg.switchPreset(presetKey, 800);
        this.statusBar.setScene(presets[presetKey].name);
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    new App();
});
