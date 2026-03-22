import { presets } from './presets.js';

/**
 * 顶部状态栏模块
 */
export class StatusBar {
  constructor(containerEl) {
    this.el = containerEl;
    this._render();
  }

  _render() {
    this.el.innerHTML = `
      <div class="status-bar-inner">
        <span class="status-item status-mode" id="status-mode">
          <span class="status-dot active"></span>
          <span>AI 联动已开启</span>
        </span>
        <span class="status-item status-scene" id="status-scene">当前背景：草原</span>
        <span class="status-item status-words" id="status-words">0 字</span>
        <span class="status-item status-hint" id="status-hint"></span>
      </div>
    `;
  }

  setMode(enabled) {
    const el = document.getElementById('status-mode');
    const dot = el.querySelector('.status-dot');
    if (enabled) {
      el.querySelector('span:last-child').textContent = 'AI 联动已开启';
      dot.classList.add('active');
      dot.classList.remove('inactive');
    } else {
      el.querySelector('span:last-child').textContent = 'AI 联动已关闭';
      dot.classList.remove('active');
      dot.classList.add('inactive');
    }
  }

  setScene(sceneName) {
    const el = document.getElementById('status-scene');
    el.textContent = `当前背景：${sceneName}`;
  }

  setLocked(locked) {
    const sceneEl = document.getElementById('status-scene');
    const current = sceneEl.textContent.replace(' 🔒', '');
    sceneEl.textContent = locked ? current + ' 🔒' : current;
  }

  setWordCount(count) {
    document.getElementById('status-words').textContent = `${count} 字`;
  }

  /**
   * 显示识别到的场景提示，附带分析来源标签
   * @param {string|null} hint  关键词文本，传 null 则清空
   * @param {string|null} source  'local'|'ai'|'fallback'|'error'|null
   */
  setAnalysisHint(hint, source) {
    const el = document.getElementById('status-hint');
    if (!hint) {
      el.textContent = '';
      el.classList.remove('visible');
      el.removeAttribute('data-source');
      return;
    }

    const sourceLabels = { local: 'Local', ai: 'AI', fallback: 'Fallback', error: '!' };
    const label = source && sourceLabels[source] ? ` [${sourceLabels[source]}]` : '';
    el.textContent = `识别：${hint}${label}`;
    el.classList.add('visible');
    el.setAttribute('data-source', source || 'local');
  }
}
