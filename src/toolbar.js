import { presets, presetKeys } from './presets.js';

/**
 * 底部工具栏模块
 */
export class Toolbar {
  constructor(containerEl) {
    this.el = containerEl;
    this.onToggleAuto = null;     // callback(enabled)
    this.onToggleLock = null;     // callback(locked)
    this.onSwitchPreset = null;   // callback(presetKey)
    this._autoEnabled = true;
    this._locked = false;
    this._presetMenuOpen = false;

    this._render();
    this._bind();
  }

  _render() {
    this.el.innerHTML = `
      <div class="toolbar-inner">
        <button class="toolbar-btn" id="btn-auto" title="关闭自动联动">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2a7 7 0 0 1 7 7c0 3-2 5.5-4 7l-3 4-3-4c-2-1.5-4-4-4-7a7 7 0 0 1 7-7z"/>
            <circle cx="12" cy="9" r="2"/>
          </svg>
          <span id="label-auto">关闭自动联动</span>
        </button>
        <button class="toolbar-btn" id="btn-lock" title="锁定背景">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span id="label-lock">锁定背景</span>
        </button>
        <div class="toolbar-btn-group" id="preset-group">
          <button class="toolbar-btn" id="btn-switch" title="切换背景">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5"/>
              <path d="M16 2v20M2 12h20"/>
            </svg>
            <span>切换背景</span>
          </button>
          <div class="preset-menu" id="preset-menu"></div>
        </div>
      </div>
    `;

    // 渲染 preset 菜单
    const menu = document.getElementById('preset-menu');
    presetKeys.forEach((key) => {
      const item = document.createElement('button');
      item.className = 'preset-menu-item';
      item.dataset.preset = key;
      item.textContent = presets[key].name;
      menu.appendChild(item);
    });
  }

  _bind() {
    // 自动联动开关
    document.getElementById('btn-auto').addEventListener('click', () => {
      this._autoEnabled = !this._autoEnabled;
      this._updateAutoBtn();
      if (this.onToggleAuto) this.onToggleAuto(this._autoEnabled);
    });

    // 锁定背景
    document.getElementById('btn-lock').addEventListener('click', () => {
      this._locked = !this._locked;
      this._updateLockBtn();
      if (this.onToggleLock) this.onToggleLock(this._locked);
    });

    // 切换背景菜单
    document.getElementById('btn-switch').addEventListener('click', (e) => {
      e.stopPropagation();
      this._presetMenuOpen = !this._presetMenuOpen;
      this._updatePresetMenu();
    });

    // preset 菜单项点击
    document.getElementById('preset-menu').addEventListener('click', (e) => {
      const item = e.target.closest('.preset-menu-item');
      if (!item) return;
      const key = item.dataset.preset;
      this._presetMenuOpen = false;
      this._updatePresetMenu();
      if (this.onSwitchPreset) this.onSwitchPreset(key);
    });

    // 点击其他地方关闭菜单
    document.addEventListener('click', () => {
      if (this._presetMenuOpen) {
        this._presetMenuOpen = false;
        this._updatePresetMenu();
      }
    });

    // 移除未完成的设置按钮
  }

  _updateAutoBtn() {
    const btn = document.getElementById('btn-auto');
    const label = document.getElementById('label-auto');
    if (this._autoEnabled) {
      btn.classList.add('active');
      btn.classList.remove('inactive');
      label.textContent = '关闭自动联动'; // 意思是点击它会关闭
      btn.setAttribute('title', '关闭自动联动');
    } else {
      btn.classList.remove('active');
      btn.classList.add('inactive');
      label.textContent = '开启自动联动'; // 意思是点击它会开启
      btn.setAttribute('title', '开启自动联动');
    }
  }

  _updateLockBtn() {
    const btn = document.getElementById('btn-lock');
    const label = document.getElementById('label-lock');
    if (this._locked) {
      btn.classList.add('active');
      label.textContent = '解除锁定';
    } else {
      btn.classList.remove('active');
      label.textContent = '锁定背景';
    }
  }

  _updatePresetMenu() {
    const menu = document.getElementById('preset-menu');
    if (this._presetMenuOpen) {
      menu.classList.add('open');
    } else {
      menu.classList.remove('open');
    }
  }

  setAutoEnabled(enabled) {
    this._autoEnabled = enabled;
    this._updateAutoBtn();
  }

  setLocked(locked) {
    this._locked = locked;
    this._updateLockBtn();
  }
}
