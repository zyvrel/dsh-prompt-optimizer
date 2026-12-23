window.__ModuleLoader__.load({
  id: '@local/prompt-optimizer',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    const NS = 'promptOptimizer';
    const PANEL_ID = 'prompt-optimizer';
    const STATUS_ENDPOINT = '/prompt-optimizer/api/status';

    const zh = {
      'panel.label': '提示词优化',
      'page.title': '提示词优化器',
      'page.subtitle': '把模糊的想法，打磨成清晰、可执行的提示词。',
      'badge.version': 'linshenkx/prompt-optimizer · v2.19.2',
      'hero.title': '把一句话，变成好提示词。',
      'hero.body': '完整引入 Prompt Optimizer 工作区。在 DSH 里继续聊天，也在手边优化、测试和比较提示词。',
      'action.open': '在 DSH 中打开',
      'action.opening': '正在打开…',
      'action.system': '在系统浏览器打开',
      'action.copy': '复制地址',
      'action.copied': '已复制',
      'action.retry': '重试',
      'status.loading': '正在启动本地工作区…',
      'status.ready': '本地工作区已就绪',
      'status.error': '本地工作区未能启动',
      'meta.local': '仅本机可访问',
      'url.label': '工作区地址',
      'error.title': '没能启动本地工作区',
      'error.body': '请重试。若仍然失败，可查看下方错误详情，或稍后再打开。',
      'error.browserUnavailable': '当前 DSH 没有可用的内置浏览器。请改用「在系统浏览器打开」。',
      'error.browserOpen': '没能打开 DSH 内置浏览器。请重试，或改用「在系统浏览器打开」。',
      'error.copy': '无法访问剪贴板，请手动复制上面的地址。',
      'steps.title': '三步开始',
      'steps.one.title': '连接模型',
      'steps.one.body': '首次打开后，可直接在快速开始卡片粘贴 API Key，或到「模型连接」接入其他模型服务。',
      'steps.two.title': '输入原始提示词',
      'steps.two.body': '选用官方优化模板或模式，让 AI 帮你把草稿改写得更清晰、更有条理。',
      'steps.three.title': '对比并保存',
      'steps.three.body': '在同一工作区测试优化前后的回答，再收藏、复制或保存到历史。',
      'features.title': '完整工作区，原样搬进 DSH',
      'features.body': '官方 v2.19.2 的界面与能力，不只是输入框旁的一个按钮。',
      'feature.user': '用户提示词',
      'feature.system': '系统提示词',
      'feature.context': '上下文',
      'feature.image': '图像',
      'feature.video': '视频',
      'feature.arena': '竞技场',
      'feature.templates': '优化模板',
      'feature.variables': '变量管理',
      'feature.favorites': '收藏夹',
      'feature.history': '历史记录',
      'feature.models': '模型连接',
      'feature.data': '数据管理',
      'foot.local': '本地服务仅监听 127.0.0.1 · 停用插件即停止',
      'foot.privacy': '模型密钥、历史和模板保存在当前浏览器本地存储。',
      'foot.source': 'GitHub 源码',
      'foot.license': '插件与上游工作区遵循 AGPL-3.0',
      'tip.config': '首次使用可在工作区右侧的快速开始卡片粘贴 API Key，或到「模型连接」配置模型。打开后可用右侧浏览器的全屏按钮铺满窗口。',
      'tip.profile': 'DSH 内置浏览器与系统浏览器的模型密钥、历史互不相通；想沿用系统浏览器里已有的配置，请用「在系统浏览器打开」。',
      'art.draftLabel': '原始草稿',
      'art.draftText': '帮我写一份周报',
      'art.optimizedLabel': '优化后',
    };

    const en = {
      'panel.label': 'Prompt optimizer',
      'page.title': 'Prompt Optimizer',
      'page.subtitle': 'Turn a rough thought into a clear, actionable prompt.',
      'badge.version': 'linshenkx/prompt-optimizer · v2.19.2',
      'hero.title': 'From one line to a better prompt.',
      'hero.body': 'The complete Prompt Optimizer workspace, right beside your DSH conversations. Refine, test, and compare prompts without leaving the app.',
      'action.open': 'Open in DSH',
      'action.opening': 'Opening…',
      'action.system': 'Open in system browser',
      'action.copy': 'Copy address',
      'action.copied': 'Copied',
      'action.retry': 'Try again',
      'status.loading': 'Starting the local workspace…',
      'status.ready': 'Local workspace ready',
      'status.error': 'Local workspace failed to start',
      'meta.local': 'Loopback only',
      'url.label': 'Workspace address',
      'error.title': 'Could not start the local workspace',
      'error.body': 'Try again. If the problem persists, check the error details below or come back a little later.',
      'error.browserUnavailable': 'DSH’s built-in browser is not available here. Use “Open in system browser” instead.',
      'error.browserOpen': 'Could not open DSH’s built-in browser. Try again, or use “Open in system browser”.',
      'error.copy': 'Clipboard access is unavailable. Copy the address above manually.',
      'steps.title': 'Three steps to a better prompt',
      'steps.one.title': 'Connect a model',
      'steps.one.body': 'On first launch, paste an API key in the Quick start card, or open Model connections to add another provider.',
      'steps.two.title': 'Enter your draft',
      'steps.two.body': 'Pick an official optimization template or mode and let AI restructure your prompt.',
      'steps.three.title': 'Compare and save',
      'steps.three.body': 'Test results before and after optimization, then favorite, copy, or keep them in history.',
      'features.title': 'The complete workspace, inside DSH',
      'features.body': 'The official v2.19.2 interface and capabilities, not just a button beside an input.',
      'feature.user': 'User prompt',
      'feature.system': 'System prompt',
      'feature.context': 'Context',
      'feature.image': 'Image',
      'feature.video': 'Video',
      'feature.arena': 'Arena',
      'feature.templates': 'Templates',
      'feature.variables': 'Variables',
      'feature.favorites': 'Favorites',
      'feature.history': 'History',
      'feature.models': 'Model connections',
      'feature.data': 'Data management',
      'foot.local': 'Local server on 127.0.0.1 only · stops when the plugin is disabled',
      'foot.privacy': 'Model keys, history, and templates stay in this browser’s local storage.',
      'foot.source': 'GitHub source',
      'foot.license': 'Plugin and upstream workspace under AGPL-3.0',
      'tip.config': 'On first use, paste an API key in the Quick start card on the right, or configure a model in Model connections. Use the browser’s fullscreen button for more room.',
      'tip.profile': 'DSH’s built-in browser and your system browser keep separate model keys and history. To keep an existing setup, choose Open in system browser.',
      'art.draftLabel': 'Draft',
      'art.draftText': 'Write a weekly update',
      'art.optimizedLabel': 'Optimized',
    };

    const FEATURES = [
      'feature.user', 'feature.system', 'feature.context', 'feature.image', 'feature.video',
      'feature.arena', 'feature.templates', 'feature.variables', 'feature.favorites',
      'feature.history', 'feature.models', 'feature.data',
    ];

    const CSS = `
      .po-page,
      .po-page * {
        box-sizing: border-box;
      }

      .po-page {
        flex: 1 1 auto;
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
      }

      .po-shell {
        display: flex;
        flex-direction: column;
        gap: 20px;
        width: 100%;
        max-width: 1000px;
        min-height: 100%;
        margin: 0 auto;
        padding: 28px clamp(20px, 4vw, 48px) 32px;
      }

      .po-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 20px;
      }

      .po-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }

      .po-logo {
        display: grid;
        flex: none;
        place-items: center;
        width: 44px;
        height: 44px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-border-l1));
        border-radius: 13px;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-brand-primary);
      }

      .po-title {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
        line-height: 28px;
      }

      .po-subtitle {
        margin: 2px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }

      .po-status {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex: none;
        padding: 6px 11px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }

      .po-status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dsw-alias-state-idle-primary);
      }

      .po-status[data-state='ready'] {
        color: var(--dsw-alias-label-primary);
      }

      .po-status[data-state='ready'] .po-status-dot {
        background: var(--dsw-alias-state-success-primary);
      }

      .po-status[data-state='error'] {
        color: var(--dsw-alias-state-error-primary);
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent);
      }

      .po-status[data-state='error'] .po-status-dot {
        background: var(--dsw-alias-state-error-primary);
      }

      @keyframes po-pulse {
        0%, 100% { opacity: 0.35; transform: scale(0.8); }
        50% { opacity: 1; transform: scale(1); }
      }

      .po-status[data-state='loading'] .po-status-dot {
        animation: po-pulse 1.25s ease-in-out infinite;
      }

      .po-hero {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(190px, 0.75fr);
        align-items: center;
        gap: 24px;
        overflow: hidden;
        padding: clamp(24px, 4vw, 38px);
        border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, var(--dsw-alias-border-l1));
        border-radius: 20px;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)) 0%,
          var(--dsw-alias-bg-layer-1) 60%);
      }

      .po-hero::after {
        content: '';
        position: absolute;
        top: -90px;
        right: -70px;
        width: 280px;
        height: 280px;
        border-radius: 50%;
        background: radial-gradient(circle,
          color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent) 0%,
          transparent 68%);
        pointer-events: none;
      }

      .po-hero-copy {
        position: relative;
        z-index: 1;
        min-width: 0;
      }

      .po-eyebrow {
        display: inline-block;
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px;
        font-weight: 500;
        letter-spacing: 0.02em;
        line-height: 18px;
      }

      .po-hero-title {
        margin: 8px 0 0;
        font-size: clamp(24px, 3.2vw, 32px);
        font-weight: 600;
        letter-spacing: -0.015em;
        line-height: 1.25;
      }

      .po-hero-body {
        max-width: 560px;
        margin: 10px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 14px;
        line-height: 1.7;
      }

      .po-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 22px;
      }

      .po-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex: none;
        height: 40px;
        padding: 0 16px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 11px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13.5px;
        font-weight: 500;
        line-height: 20px;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
      }

      .po-btn:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }

      .po-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }

      .po-btn-primary {
        border-color: transparent;
        background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base);
        font-weight: 600;
        padding: 0 18px;
      }

      .po-btn-ghost {
        height: 32px;
        padding: 0 10px;
        border-color: transparent;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
      }

      @media (hover: hover) {
        .po-btn:hover:not(:disabled) {
          background: var(--dsw-alias-bg-layer-2);
          color: var(--dsw-alias-label-primary);
        }

        .po-btn-primary:hover:not(:disabled) {
          border-color: transparent;
          background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary));
          color: var(--dsw-alias-bg-base);
        }

        .po-btn-ghost:hover:not(:disabled) {
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
        }
      }

      .po-inline-error {
        display: flex;
        align-items: flex-start;
        gap: 7px;
        margin: 12px 0 0;
        color: var(--dsw-alias-state-error-primary);
        font-size: 12.5px;
        line-height: 1.55;
      }

      .po-inline-error svg {
        flex: none;
        margin-top: 2px;
      }

      .po-url-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 8px;
        margin-top: 16px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 20px;
      }

      .po-url {
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--dsw-alias-label-primary);
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11.5px;
        user-select: all;
      }

      .po-url-sep {
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: var(--dsw-alias-label-secondary);
        opacity: 0.6;
      }

      .po-tip {
        margin: 8px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.6;
      }

      .po-art {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }

      .po-art-card {
        width: 100%;
        max-width: 220px;
        padding: 13px 15px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1);
        box-shadow: 0 8px 22px -16px color-mix(in srgb, var(--dsw-alias-label-primary) 45%, transparent);
      }

      .po-art-card-optimized {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1));
        transform: translateX(10px);
      }

      .po-art-label {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        font-weight: 500;
        letter-spacing: 0.04em;
        line-height: 16px;
      }

      .po-art-label svg {
        color: var(--dsw-alias-brand-primary);
      }

      .po-art-text {
        margin-top: 5px;
        font-size: 12.5px;
        line-height: 18px;
      }

      .po-art-lines {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 8px;
      }

      .po-art-lines span {
        display: block;
        height: 5px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-bg-layer-2));
      }

      .po-art-lines span:nth-child(1) { width: 88%; }
      .po-art-lines span:nth-child(2) { width: 68%; }
      .po-art-lines span:nth-child(3) { width: 46%; }

      .po-art-arrow {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1));
        border-radius: 50%;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-brand-primary);
      }

      .po-alert {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 16px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);
        border-radius: 14px;
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1));
      }

      .po-alert-icon {
        flex: none;
        margin-top: 1px;
        color: var(--dsw-alias-state-error-primary);
      }

      .po-alert-copy {
        flex: 1 1 240px;
        min-width: 0;
      }

      .po-alert-title {
        margin: 0;
        font-size: 13px;
        font-weight: 600;
        line-height: 20px;
      }

      .po-alert-body {
        margin: 2px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
        line-height: 1.55;
      }

      .po-alert-detail {
        display: block;
        margin-top: 5px;
        overflow-wrap: anywhere;
        color: var(--dsw-alias-label-secondary);
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11.5px;
        line-height: 1.5;
      }

      .po-section-title {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        line-height: 22px;
      }

      .po-section-body {
        margin: 3px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.6;
      }

      .po-steps {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 2px;
      }

      .po-step {
        min-width: 0;
        padding: 17px 18px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        background: var(--dsw-alias-bg-layer-1);
      }

      .po-step-num {
        display: grid;
        place-items: center;
        width: 25px;
        height: 25px;
        margin-bottom: 11px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-brand-primary);
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
      }

      .po-step-title {
        margin: 0;
        font-size: 13.5px;
        font-weight: 600;
        line-height: 20px;
      }

      .po-step-body {
        margin: 5px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
        line-height: 1.65;
      }

      .po-features {
        padding: 20px 22px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        background: var(--dsw-alias-bg-layer-1);
      }

      .po-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 13px;
      }

      .po-chip {
        padding: 5px 11px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        line-height: 18px;
      }

      .po-foot {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 18px;
        margin-top: auto;
        padding-top: 16px;
        border-top: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px;
        line-height: 18px;
      }

      .po-foot-links {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 10px;
      }

      .po-foot a {
        color: var(--dsw-alias-label-secondary);
        text-decoration: underline;
        text-underline-offset: 2px;
      }

      .po-foot a:hover {
        color: var(--dsw-alias-label-primary);
      }

      .po-foot a:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
        border-radius: 4px;
      }

      .po-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      @media (max-width: 780px) {
        .po-hero {
          grid-template-columns: minmax(0, 1fr);
        }

        .po-art {
          flex-direction: row;
          justify-content: center;
          align-items: stretch;
        }

        .po-art-card {
          max-width: 200px;
        }

        .po-art-card-optimized {
          transform: none;
        }

        .po-art-arrow {
          align-self: center;
          flex: none;
        }

        .po-steps {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      @media (max-width: 520px) {
        .po-shell {
          padding-top: 22px;
          gap: 16px;
        }

        .po-hero {
          padding: 22px 18px;
          border-radius: 16px;
        }

        .po-actions {
          align-items: stretch;
          flex-direction: column;
        }

        .po-btn {
          width: 100%;
        }

        .po-btn-ghost {
          width: auto;
          align-self: flex-start;
        }

        .po-art {
          display: none;
        }

        .po-features {
          padding: 17px 16px;
        }
      }

      @media (pointer: coarse) {
        .po-btn {
          min-height: 44px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .po-btn {
          transition: none;
        }

        .po-status[data-state='loading'] .po-status-dot {
          animation: none;
          opacity: 1;
        }
      }
    `;

    function PromptIcon({ size = 18 }) {
      const edge = typeof size === 'number' ? size : 18;
      return h('svg', {
        width: edge,
        height: edge,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M5.2 4.75h13.6a2.75 2.75 0 0 1 2.75 2.75v7.1a2.75 2.75 0 0 1-2.75 2.75h-6.1l-4.2 3.1v-3.1H5.2a2.75 2.75 0 0 1-2.75-2.75V7.5A2.75 2.75 0 0 1 5.2 4.75Z' }),
      h('path', { d: 'M7 9.1h8.6M7 12.6h5.4' }),
      h('path', { d: 'm18.5 5.3.55 1.4 1.4.55-1.4.55-.55 1.4-.55-1.4-1.4-.55 1.4-.55Z', fill: 'currentColor', stroke: 'none' }));
    }

    function SparkleIcon({ size = 16 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M12 2.8c.35 3.7 2.1 6.2 5.9 7.2-3.8 1-5.55 3.5-5.9 7.2-.35-3.7-2.1-6.2-5.9-7.2 3.8-1 5.55-3.5 5.9-7.2ZM19.1 15.3c.16 1.7.98 2.85 2.75 3.3-1.77.46-2.59 1.6-2.75 3.3-.16-1.7-.98-2.84-2.75-3.3 1.77-.45 2.59-1.6 2.75-3.3ZM5.2 15.6c.14 1.45.85 2.44 2.35 2.84-1.5.4-2.21 1.38-2.35 2.84-.14-1.46-.85-2.44-2.35-2.84 1.5-.4 2.21-1.39 2.35-2.84Z' }));
    }

    function ArrowUpRightIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M7 17 17 7M8.5 7H17v8.5' }));
    }

    function ExternalIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M13.5 5.25H19v5.5M19 5.25l-8.3 8.3M17.4 13.7v4.25a1.3 1.3 0 0 1-1.3 1.3H6.55a1.3 1.3 0 0 1-1.3-1.3V8.45a1.3 1.3 0 0 1 1.3-1.3h4.2' }));
    }

    function CopyIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      },
      h('rect', { x: 8.5, y: 8.5, width: 11, height: 11, rx: 2.2 }),
      h('path', { d: 'M15.5 8.5V6.7a2 2 0 0 0-2-2H6.7a2 2 0 0 0-2 2v6.8a2 2 0 0 0 2 2h1.8' }));
    }

    function CheckIcon({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      }, h('path', { d: 'm5 12.5 4.2 4.2L19 7.3' }));
    }

    function AlertIcon({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      },
      h('circle', { cx: 12, cy: 12, r: 9 }),
      h('path', { d: 'M12 7.5v5.3M12 16.3v.1' }));
    }

    function createBuiltInBrowserOpener(ctx) {
      const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
      let requestSerial = 0;

      const currentPanelId = () => {
        try {
          const panelInfo = ctx.layout.panelInfo;
          if (!panelInfo || typeof panelInfo.getSnapshot !== 'function') return null;
          const snapshot = panelInfo.getSnapshot();
          return snapshot ? snapshot.activePanelId : null;
        } catch (_error) {
          return null;
        }
      };

      return async function openInBuiltInBrowser(url) {
        const request = ++requestSerial;
        if (!ctx.sidebarRightTabs || !ctx.sidebarRightTabs.get('browser')) {
          return { ok: false, reason: 'unavailable' };
        }
        try {
          ctx.layout.selectPanel(null);
        } catch (_error) {
          return { ok: false, reason: 'failed' };
        }

        const startedAt = Date.now();
        const deadline = startedAt + 5000;
        let triedStartingSession = false;

        while (Date.now() < deadline) {
          if (request !== requestSerial) return { ok: false, reason: 'cancelled' };
          if (currentPanelId() !== null) return { ok: false, reason: 'cancelled' };
          try {
            ctx.sidebarRight.openTab('browser', { params: { url } });
            return { ok: true };
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error || '');
            if (!message.includes('no session surface is mounted')) break;
          }

          if (!triedStartingSession && Date.now() - startedAt >= 300 && ctx.sidebarRight.mounted.getSnapshot() === undefined) {
            triedStartingSession = true;
            const workspace = typeof ctx.get === 'function' ? ctx.get('uiWorkspace') : undefined;
            try {
              workspace?.startSession?.();
            } catch (_error) {
              // The retry loop reports a failure if no session becomes available.
            }
          }
          await sleep(60);
        }

        if (request === requestSerial && currentPanelId() === null) {
          try {
            ctx.layout.selectPanel(PANEL_ID);
          } catch (_error) {
            // The original panel already disappears from view when selecting the conversation fails.
          }
        }
        return { ok: false, reason: 'failed' };
      };
    }

    function PromptOptimizerPanel({ t, openInBuiltInBrowser }) {
      const [attempt, setAttempt] = useState(0);
      const [status, setStatus] = useState('loading');
      const [workspace, setWorkspace] = useState(null);
      const [error, setError] = useState('');
      const [opening, setOpening] = useState(false);
      const [openError, setOpenError] = useState('');
      const [copyState, setCopyState] = useState('idle');
      const copyTimer = useRef(null);

      useEffect(() => {
        let cancelled = false;
        setStatus('loading');
        setError('');
        setWorkspace(null);
        setOpenError('');
        (async () => {
          try {
            const response = await fetch(STATUS_ENDPOINT, { cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const body = await response.json();
            if (cancelled) return;
            if (!body || body.ok !== true || typeof body.url !== 'string') {
              throw new Error((body && body.error) || 'The local workspace returned no address.');
            }
            setWorkspace(body);
            setStatus('ready');
          } catch (requestError) {
            if (cancelled) return;
            setError(requestError instanceof Error ? requestError.message : String(requestError || ''));
            setStatus('error');
          }
        })();
        return () => {
          cancelled = true;
        };
      }, [attempt]);

      useEffect(() => () => {
        if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      }, []);

      const retry = useCallback(() => {
        setAttempt((value) => value + 1);
      }, []);

      const openBuiltIn = useCallback(async () => {
        if (status !== 'ready' || !workspace || opening) return;
        setOpening(true);
        setOpenError('');
        try {
          const url = `${workspace.url}/#/basic/user`;
          const result = await openInBuiltInBrowser(url);
          if (!result || result.ok !== true) {
            setOpening(false);
            setOpenError(t(result && result.reason === 'unavailable' ? 'error.browserUnavailable' : 'error.browserOpen'));
          }
          // On success the panel is replaced by the conversation and the built-in browser.
        } catch (_error) {
          setOpening(false);
          setOpenError(t('error.browserOpen'));
        }
      }, [status, workspace, opening, openInBuiltInBrowser, t]);

      const copyAddress = useCallback(async () => {
        if (!workspace || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          setCopyState('failed');
          setOpenError(t('error.copy'));
          return;
        }
        try {
          await navigator.clipboard.writeText(`${workspace.url}/#/basic/user`);
          setCopyState('copied');
          setOpenError('');
          if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
          copyTimer.current = window.setTimeout(() => {
            copyTimer.current = null;
            setCopyState('idle');
          }, 2000);
        } catch (_error) {
          setCopyState('failed');
          setOpenError(t('error.copy'));
        }
      }, [workspace, t]);

      const ready = status === 'ready' && workspace;
      const statusText = status === 'ready' ? t('status.ready') : status === 'error' ? t('status.error') : t('status.loading');
      const workspaceAddress = ready ? `${workspace.url}/#/basic/user` : null;
      const copyLabel = copyState === 'copied' ? t('action.copied') : t('action.copy');

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('section', { className: 'po-page', 'aria-labelledby': 'po-title' },
          h('div', { className: 'po-shell' },
            h('header', { className: 'po-head' },
              h('div', { className: 'po-brand' },
                h('span', { className: 'po-logo', 'aria-hidden': true }, h(PromptIcon, { size: 25 })),
                h('div', { style: { minWidth: 0 } },
                  h('h1', { className: 'po-title', id: 'po-title' }, t('page.title')),
                  h('p', { className: 'po-subtitle' }, t('page.subtitle')))),
              h('span', {
                className: 'po-status',
                'data-state': status,
                role: 'status',
                'aria-live': 'polite',
              },
              h('span', { className: 'po-status-dot', 'aria-hidden': true }),
              statusText)),

            h('div', { className: 'po-hero' },
              h('div', { className: 'po-hero-copy' },
                h('span', { className: 'po-eyebrow' }, t('badge.version')),
                h('h2', { className: 'po-hero-title' }, t('hero.title')),
                h('p', { className: 'po-hero-body' }, t('hero.body')),
                h('div', { className: 'po-actions' },
                  h('button', {
                    type: 'button',
                    className: 'po-btn po-btn-primary',
                    onClick: openBuiltIn,
                    disabled: !ready || opening,
                    'aria-busy': opening,
                  }, h(SparkleIcon, { size: 16 }), opening ? t('action.opening') : t('action.open')),
                  ready
                    ? h('a', {
                        className: 'po-btn',
                        href: workspaceAddress,
                        target: '_blank',
                        rel: 'noopener noreferrer',
                      }, h(ExternalIcon), t('action.system'))
                    : null,
                  ready
                    ? h('button', {
                        type: 'button',
                        className: 'po-btn po-btn-ghost',
                        onClick: copyAddress,
                      }, copyState === 'copied' ? h(CheckIcon) : h(CopyIcon), copyLabel)
                    : null),
                openError
                  ? h('p', { className: 'po-inline-error', role: 'alert' },
                      h(AlertIcon),
                      h('span', null, openError))
                  : null,
                ready
                  ? h(React.Fragment, null,
                      h('div', { className: 'po-url-row' },
                        h('span', null, t('url.label')),
                        h('code', { className: 'po-url' }, workspaceAddress),
                        h('span', { className: 'po-url-sep', 'aria-hidden': true }),
                        h('span', null, t('meta.local'))),
                      h('p', { className: 'po-tip' }, t('tip.config')),
                      h('p', { className: 'po-tip' }, t('tip.profile')))
                  : null),

              h('div', { className: 'po-art', 'aria-hidden': true },
                h('div', { className: 'po-art-card' },
                  h('div', { className: 'po-art-label' }, t('art.draftLabel')),
                  h('div', { className: 'po-art-text' }, t('art.draftText'))),
                h('div', { className: 'po-art-arrow' }, h(SparkleIcon, { size: 13 })),
                h('div', { className: 'po-art-card po-art-card-optimized' },
                  h('div', { className: 'po-art-label' },
                    h(SparkleIcon, { size: 11 }),
                    t('art.optimizedLabel')),
                  h('div', { className: 'po-art-lines' },
                    h('span'), h('span'), h('span'))))),

            status === 'error'
              ? h('div', { className: 'po-alert', role: 'alert' },
                  h('span', { className: 'po-alert-icon' }, h(AlertIcon, { size: 17 })),
                  h('div', { className: 'po-alert-copy' },
                    h('p', { className: 'po-alert-title' }, t('error.title')),
                    h('p', { className: 'po-alert-body' }, t('error.body')),
                    error ? h('code', { className: 'po-alert-detail' }, error) : null),
                  h('button', { type: 'button', className: 'po-btn', onClick: retry }, t('action.retry')))
              : null,

            h('section', { 'aria-label': t('steps.title') },
              h('h2', { className: 'po-section-title' }, t('steps.title')),
              h('div', { className: 'po-steps', style: { marginTop: '10px' } },
                [['1', 'steps.one.title', 'steps.one.body'], ['2', 'steps.two.title', 'steps.two.body'], ['3', 'steps.three.title', 'steps.three.body']]
                  .map(([number, titleKey, bodyKey]) => h('div', { className: 'po-step', key: number },
                    h('span', { className: 'po-step-num' }, number),
                    h('h3', { className: 'po-step-title' }, t(titleKey)),
                    h('p', { className: 'po-step-body' }, t(bodyKey)))))),

            h('section', { className: 'po-features', 'aria-label': t('features.title') },
              h('h2', { className: 'po-section-title' }, t('features.title')),
              h('p', { className: 'po-section-body' }, t('features.body')),
              h('div', { className: 'po-chips' },
                FEATURES.map((key) => h('span', { className: 'po-chip', key }, t(key))))),

            h('footer', { className: 'po-foot' },
              h('span', null, t('foot.local'), ' · ', t('foot.privacy')),
              h('span', { className: 'po-foot-links' },
                h('a', {
                  href: 'https://github.com/linshenkx/prompt-optimizer',
                  target: '_blank',
                  rel: 'noopener noreferrer',
                }, t('foot.source')),
                h('span', { 'aria-hidden': true }, '·'),
                h('span', null, t('foot.license')))))));
    }

    return {
      inject: ['slots', 'locale', 'layout', 'sidebarRight', 'sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'prompt-optimizer: dictionaries');
        const boundT = ctx.locale.bind(NS);
        const openInBuiltInBrowser = createBuiltInBrowserOpener(ctx);
        const BoundPanel = (props) => h(PromptOptimizerPanel, {
          ...props,
          t: typeof props.t === 'function' ? props.t : boundT,
          openInBuiltInBrowser,
        });

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, BoundPanel));

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 25,
          locale: NS,
          label: () => boundT('panel.label'),
        }, PromptIcon));
      },
    };
  },
});
