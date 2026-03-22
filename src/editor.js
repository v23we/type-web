/**
 * 编辑器模块
 * 管理 contenteditable 区域的逻辑、字数统计、placeholder
 */
export class Editor {
  constructor(editorEl) {
    this.el = editorEl;
    this.onWordCountChange = null;
    this.onTextChange = null; // Phase 3-1: 由 main.js 接入，用于触发分析
    this._wordCount = 0;
    this._placeholder = '开始书写你的故事…';

    this._init();
  }

  _init() {
    this.el.setAttribute('contenteditable', 'true');
    this.el.setAttribute('spellcheck', 'false');
    this.el.setAttribute('data-placeholder', this._placeholder);

    // 监听输入
    this.el.addEventListener('input', () => {
      this._updateWordCount();
      this._updatePlaceholderState();
      if (this.onTextChange) {
        this.onTextChange(this.getText());
      }
    });

    // 粘贴时只保留纯文本
    this.el.addEventListener('paste', (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text);
    });

    // 初始 placeholder 状态
    this._updatePlaceholderState();

    // 自动聚焦
    setTimeout(() => this.el.focus(), 100);
  }

  _updatePlaceholderState() {
    const text = this.el.innerText.trim();
    if (text.length === 0) {
      this.el.classList.add('is-empty');
    } else {
      this.el.classList.remove('is-empty');
    }
  }

  _updateWordCount() {
    const text = this.el.innerText || '';
    // 仅统计所有非空白字符数，包含中英文、数字、标点（空格和换行不计入）
    const matches = text.match(/[^\s]/g);
    this._wordCount = matches ? matches.length : 0;

    if (this.onWordCountChange) {
      this.onWordCountChange(this._wordCount);
    }
  }

  getText() {
    return this.el.innerText || '';
  }

  getWordCount() {
    return this._wordCount;
  }
}
