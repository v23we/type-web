import { presets, presetKeys } from './presets.js';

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
    document.getElementById('status-scene').textContent = `当前背景：${sceneName}`;
  }

  setLocked(locked) {
    const sceneEl = document.getElementById('status-scene');
    const current = sceneEl.textContent.replace(' 🔒', '');
    sceneEl.textContent = locked ? current + ' 🔒' : current;
  }

  setWordCount(count) {
    document.getElementById('status-words').textContent = `${count} 字`;
  }
}
