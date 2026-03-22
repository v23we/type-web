/**
 * 调试面板模块 (Phase 3-2)
 *
 * 仅在 URL 含 ?debug=1 时激活。
 * 提供分析器模式切换（Local / AI / Auto）以及实时结果展示。
 */

/**
 * 初始化调试面板
 * @param {import('./analyzer-provider.js').AnalyzerProvider} provider
 * @param {import('./statusbar.js').StatusBar} statusBar
 */
export function initDebugPanel(provider, statusBar) {
  const panel = document.getElementById('debug-panel');
  if (!panel) return;
  panel.style.display = 'block';

  const modeRadios = panel.querySelectorAll('input[name="analyzer-mode"]');
  const sourceEl = document.getElementById('debug-source');
  const resultEl = document.getElementById('debug-result');

  // 同步初始模式
  modeRadios.forEach(r => {
    r.checked = r.value === provider.mode;
    r.addEventListener('change', () => {
      if (r.checked) {
        provider.setMode(r.value);
        updateSource(provider.lastSource);
      }
    });
  });

  // 监听来源变化
  provider.onSourceChange = (source, result) => {
    updateSource(source);
    if (result) {
      resultEl.textContent = JSON.stringify(result, null, 2);
    }
  };

  function updateSource(source) {
    const badges = { local: '🟢 Local', ai: '🔵 AI', fallback: '🟡 Fallback', error: '🔴 Error' };
    sourceEl.textContent = badges[source] || source;
    // 同步状态栏来源颜色
    sourceEl.setAttribute('data-source', source);
  }
}
