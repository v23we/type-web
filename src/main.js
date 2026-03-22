import './style.css';
import { BackgroundRenderer } from './background.js';
import { Editor } from './editor.js';
import { StatusBar } from './statusbar.js';
import { Toolbar } from './toolbar.js';
import { presets } from './presets.js';

/**
 * 应用入口
 */
class App {
  constructor() {
    this.currentPresetKey = 'grassland';
    this.autoEnabled = true;
    this.locked = false;

    this._initBackground();
    this._initEditor();
    this._initStatusBar();
    this._initToolbar();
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
    };

    this.toolbar.onToggleLock = (locked) => {
      this.locked = locked;
      this.statusBar.setLocked(locked);
    };

    this.toolbar.onSwitchPreset = (key) => {
      this._switchTo(key);
    };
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
