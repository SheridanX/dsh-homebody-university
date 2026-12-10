export const BASE_CSS = String.raw`/* Homebody University — theme-token-only UI */
.lc-root {
  --lc-radius: 18px;
  --lc-radius-sm: 12px;
  --lc-shadow: 0 14px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  --lc-shadow-soft: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  --lc-border: 1px solid var(--dsw-alias-border-l3);
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100%;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family-sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.lc-root *, .lc-root *::before, .lc-root *::after { box-sizing: border-box; }
.lc-root button, .lc-root input, .lc-root textarea, .lc-root select { font: inherit; }
.lc-root input, .lc-root textarea, .lc-root select { color: inherit; }
.lc-root button { cursor: pointer; }
.lc-root button:disabled { cursor: not-allowed; opacity: .55; }
.lc-root :focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.lc-root ::selection { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 26%, transparent); }
.lc-root ::-webkit-scrollbar { width: 8px; height: 8px; }
.lc-root ::-webkit-scrollbar-thumb { background: var(--dsw-alias-scrollbar-hover-l1, var(--dsw-alias-border-l4)); border-radius: 999px; }
.lc-root ::-webkit-scrollbar-track { background: transparent; }
.lc-icon { flex: 0 0 auto; display: inline-block; vertical-align: middle; }
.lc-muted { color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.lc-loading { align-items: center; justify-content: center; gap: 12px; text-align: center; color: var(--dsw-alias-label-secondary); }
.lc-loading h2 { margin: 6px 0 0; font-size: 18px; color: var(--dsw-alias-label-primary); }
.lc-loading p { margin: 0; }
.lc-loader { display: flex; gap: 5px; }
.lc-loader span { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); animation: lc-bounce 1s infinite ease-in-out; }
.lc-loader span:nth-child(2) { animation-delay: .12s; }
.lc-loader span:nth-child(3) { animation-delay: .24s; }
@keyframes lc-bounce { 0%, 80%, 100% { transform: translateY(0); opacity: .45; } 40% { transform: translateY(-7px); opacity: 1; } }
@keyframes lc-spin { to { transform: rotate(360deg); } }
.lc-spin { animation: lc-spin 1s linear infinite; }

/* Top bar */
.lc-topbar {
  position: relative;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 18px;
  height: 62px;
  flex: 0 0 62px;
  padding: 0 20px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 88%, transparent);
  backdrop-filter: blur(18px);
}
.lc-brand { display: flex; align-items: center; gap: 10px; background: none; border: 0; padding: 0; color: inherit; text-align: left; }
.lc-brand-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; color: var(--dsw-alias-label-on-color, #fff); background: linear-gradient(135deg, var(--dsw-alias-state-business-primary), var(--dsw-static-violet-400)); box-shadow: 0 6px 16px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent); }
.lc-brand-copy { display: flex; flex-direction: column; line-height: 1.1; }
.lc-brand-copy strong { font-size: 15px; letter-spacing: .06em; }
.lc-brand-copy small { font-size: 10px; letter-spacing: .16em; color: var(--dsw-alias-label-tertiary); margin-top: 3px; }
.lc-search-wrap { position: relative; flex: 1 1 auto; max-width: 430px; display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); }
.lc-search-wrap:focus-within { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-bg-base); }
.lc-search-wrap input { flex: 1; min-width: 0; border: 0; background: transparent; outline: 0; font-size: 13px; }
.lc-search-wrap input::placeholder { color: var(--dsw-alias-label-tertiary); }
.lc-search-panel { position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 45; padding: 6px; border: var(--lc-border); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--lc-shadow); }
.lc-search-row { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; padding: 8px 10px; border: 0; border-radius: 8px; background: none; text-align: left; }
.lc-search-row:hover, .lc-search-row:focus-visible { background: var(--dsw-alias-interactive-bg-hover); }
.lc-search-row strong { font-size: 13px; font-weight: 600; }
.lc-search-kind { color: var(--dsw-alias-label-tertiary); font-size: 10px; text-transform: uppercase; letter-spacing: .08em; }
.lc-search-empty { padding: 14px; color: var(--dsw-alias-label-tertiary); text-align: center; font-size: 12px; }
.lc-top-actions { display: flex; align-items: center; gap: 10px; margin-left: auto; }
.lc-mode-pill { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; white-space: nowrap; }
.lc-mode-pill::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary); }
.lc-mode-pill.is-host::before { background: var(--dsw-alias-state-success-primary); }
.lc-student-select { display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 8px 0 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.lc-student-select select { max-width: 120px; border: 0; background: transparent; outline: 0; font-size: 12px; font-weight: 600; appearance: none; padding-right: 4px; }
.lc-student-menu-wrap { position: relative; }
.lc-student-trigger { display: flex; align-items: center; gap: 7px; min-width: 136px; height: 40px; padding: 0 9px 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); text-align: left; }
.lc-student-trigger:hover, .lc-student-trigger.is-open { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-interactive-bg-hover); }
.lc-student-trigger > span:nth-child(2) { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.lc-student-trigger strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; }
.lc-student-trigger small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-student-trigger .lc-icon { color: var(--dsw-alias-label-tertiary); }
.lc-student-menu { position: absolute; z-index: 60; top: calc(100% + 7px); right: 0; width: 268px; padding: 6px; border: var(--lc-border); border-radius: 13px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--lc-shadow); }
.lc-student-menu-label { padding: 5px 8px 6px; color: var(--dsw-alias-label-tertiary); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
.lc-student-menu-row, .lc-student-menu-add { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px; border: 0; border-radius: 9px; background: none; text-align: left; }
.lc-student-menu-row:hover, .lc-student-menu-row:focus-visible, .lc-student-menu-add:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-student-menu-row.is-active { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent); }
.lc-student-menu-row > span:nth-child(2), .lc-student-menu-add > span:nth-child(2) { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.lc-student-menu-row strong, .lc-student-menu-add strong { font-size: 11.5px; }
.lc-student-menu-row small, .lc-student-menu-add small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-student-menu-row .lc-icon { color: var(--dsw-alias-state-business-primary); }
.lc-student-menu-sep { height: 1px; margin: 5px 4px; background: var(--dsw-alias-border-l2); }
.lc-mobile-nav-btn { display: none; border: 0; background: none; color: var(--dsw-alias-label-secondary); padding: 4px; }

/* Shell + navigation */
.lc-shell { display: flex; flex: 1; min-height: 0; }
.lc-nav {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 232px;
  flex: 0 0 232px;
  padding: 18px 12px 12px;
  border-right: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 96%, var(--dsw-alias-bg-module-platform));
  overflow-y: auto;
}
.lc-nav-title { padding: 0 10px 8px; font-size: 10px; letter-spacing: .16em; color: var(--dsw-alias-label-tertiary); text-transform: uppercase; }
.lc-nav nav { display: flex; flex-direction: column; gap: 2px; }
.lc-nav-item { position: relative; display: flex; align-items: center; gap: 10px; width: 100%; height: 36px; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: var(--dsw-alias-label-secondary); font-size: 13px; text-align: left; }
.lc-nav-item:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lc-nav-item.is-active { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-nav-item.is-active .lc-icon { color: currentColor; }
.lc-nav-dot { width: 5px; height: 5px; margin-left: auto; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }
.lc-nav-item.is-active .lc-nav-dot { background: currentColor; }
.lc-nav-count { margin-left: auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 10px; font-style: normal; line-height: 18px; text-align: center; }
.lc-nav-spacer { flex: 1; min-height: 18px; }
.lc-add-student { display: flex; align-items: center; gap: 9px; padding: 8px 9px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 11px; background: none; text-align: left; }
.lc-add-student:hover { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-interactive-bg-hover); }
.lc-add-student-icon { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.lc-add-student strong { display: block; font-size: 12px; }
.lc-add-student small { display: block; margin-top: 1px; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.lc-memory-card { display: grid; grid-template-columns: 26px 1fr; gap: 8px; margin-top: 10px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.lc-memory-icon { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-memory-card strong { font-size: 11px; }
.lc-memory-card p { margin: 2px 0 6px; font-size: 10px; line-height: 1.45; color: var(--dsw-alias-label-tertiary); }
.lc-save-dot { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; color: var(--dsw-alias-state-success-primary); }
.lc-save-dot::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.lc-save-dot.is-saving { color: var(--dsw-alias-state-warn-primary); }
.lc-save-dot.is-error { color: var(--dsw-alias-state-error-primary); }
.lc-main { flex: 1; min-width: 0; overflow-y: auto; overflow-x: hidden; }

/* Pages */
.lc-page { width: 100%; max-width: 1360px; margin: 0 auto; padding: 26px 28px 44px; }
.lc-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 20px; }
.lc-page-head h1 { margin: 4px 0 6px; font-size: clamp(24px, 2.6vw, 34px); line-height: 1.12; letter-spacing: -.035em; font-weight: 650; }
.lc-page-head p { max-width: 680px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.lc-eyebrow { display: inline-block; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
.lc-page-head-actions { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; padding-top: 12px; }
.lc-page-head-side { padding-top: 16px; }
.lc-status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.lc-status-pill::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.lc-status-pill.is-demo::before { background: var(--dsw-alias-state-warn-primary); }

/* Buttons */
.lc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 36px; padding: 0 15px; border: 1px solid transparent; border-radius: 10px; font-size: 12.5px; font-weight: 600; line-height: 1; white-space: nowrap; transition: background .16s ease, border-color .16s ease, transform .16s ease; }
.lc-btn:active:not(:disabled) { transform: translateY(1px); }
.lc-btn-sm { height: 30px; padding: 0 11px; border-radius: 8px; font-size: 11.5px; gap: 5px; }
.lc-btn-md { height: 36px; }
.lc-btn-primary { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 86%, var(--dsw-alias-label-primary)); }
.lc-btn-ghost { background: transparent; border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.lc-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lc-btn-danger { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent); color: var(--dsw-alias-state-error-primary); }
.lc-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }
.lc-icon-btn { display: inline-grid; place-items: center; width: 30px; height: 30px; border: 1px solid transparent; border-radius: 8px; background: none; color: var(--dsw-alias-label-secondary); }
.lc-icon-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lc-text-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; color: var(--dsw-alias-state-business-primary); font-size: 11.5px; padding: 0; }
.lc-text-link:hover { text-decoration: underline; }

/* Badges */
.lc-badge { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px; border-radius: 999px; font-size: 10px; font-weight: 600; white-space: nowrap; }
.lc-badge-neutral { background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }
.lc-badge-blue { background: color-mix(in srgb, var(--dsw-static-blue-500) 12%, transparent); color: var(--dsw-static-blue-600); }
.lc-badge-green { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-badge-amber { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary)); }
.lc-badge-red { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); }

/* Cards, titles, progress */
.lc-card { padding: 18px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); box-shadow: 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 2%, transparent); }
.lc-section-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.lc-section-heading { display: flex; gap: 9px; align-items: flex-start; }
.lc-section-icon { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-section-title h2 { margin: 0; font-size: 16px; font-weight: 650; letter-spacing: -.01em; }
.lc-section-title p { margin: 2px 0 0; font-size: 11.5px; color: var(--dsw-alias-label-tertiary); }
.lc-section-action { flex: 0 0 auto; }
.lc-progress { overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); }
.lc-progress > span { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .35s ease; }
.lc-tone-blue .lc-progress > span, .lc-progress.lc-tone-blue > span { background: var(--dsw-static-blue-500); }
.lc-tone-violet .lc-progress > span, .lc-progress.lc-tone-violet > span { background: var(--dsw-static-violet-400); }
.lc-tone-green .lc-progress > span, .lc-progress.lc-tone-green > span { background: var(--dsw-alias-state-success-primary); }
.lc-tone-amber .lc-progress > span, .lc-progress.lc-tone-amber > span { background: var(--dsw-alias-state-warn-primary); }
.lc-tone-red .lc-progress > span, .lc-progress.lc-tone-red > span { background: var(--dsw-alias-state-error-primary); }
.lc-ring { position: relative; display: inline-grid; place-items: center; color: var(--dsw-alias-state-business-primary); }
.lc-ring-green { color: var(--dsw-alias-state-success-primary); }
.lc-ring-red { color: var(--dsw-alias-state-error-primary); }
.lc-ring-violet { color: var(--dsw-static-violet-400); }
.lc-ring-amber { color: var(--dsw-alias-state-warn-primary); }
.lc-ring svg { position: absolute; inset: 0; }
.lc-ring-value { transition: stroke-dashoffset .6s ease; }
.lc-ring-label { position: relative; z-index: 1; text-align: center; line-height: 1; }
.lc-ring-label strong { display: block; font-size: 22px; letter-spacing: -.04em; }
.lc-ring-label strong small { font-size: 10px; margin-left: 1px; }
.lc-ring-label span { display: block; margin-top: 4px; font-size: 9px; color: var(--dsw-alias-label-tertiary); }

/* Empty */
.lc-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 42px 20px; text-align: center; }
.lc-empty-icon { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 18px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-empty h3 { margin: 14px 0 4px; font-size: 16px; }
.lc-empty p { max-width: 420px; margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }
.lc-empty-action { margin-top: 16px; }

/* Avatar + subject */
.lc-avatar { display: inline-grid; place-items: center; border-radius: 50%; color: var(--dsw-alias-label-on-color, #fff); font-weight: 650; flex: 0 0 auto; }
.lc-avatar-blue { background: linear-gradient(135deg, var(--dsw-static-blue-400), var(--dsw-static-blue-600)); }
.lc-avatar-violet { background: linear-gradient(135deg, var(--dsw-static-violet-400), var(--dsw-static-violet-600)); }
.lc-avatar-green { background: linear-gradient(135deg, var(--dsw-static-green-400), var(--dsw-static-green-500)); }
.lc-avatar-amber { background: linear-gradient(135deg, var(--dsw-static-amber-400), var(--dsw-static-amber-600)); }
.lc-avatar-red { background: linear-gradient(135deg, var(--dsw-static-red-400), var(--dsw-static-red-600)); }
.lc-subject-blue { --lc-accent: var(--dsw-static-blue-500); --lc-soft: color-mix(in srgb, var(--dsw-static-blue-500) 11%, transparent); --lc-border: color-mix(in srgb, var(--dsw-static-blue-500) 28%, transparent); }
.lc-subject-violet { --lc-accent: var(--dsw-static-violet-400); --lc-soft: color-mix(in srgb, var(--dsw-static-violet-400) 12%, transparent); --lc-border: color-mix(in srgb, var(--dsw-static-violet-400) 28%, transparent); }
.lc-subject-green { --lc-accent: var(--dsw-alias-state-success-primary); --lc-soft: color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent); --lc-border: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent); }
.lc-subject-amber { --lc-accent: var(--dsw-alias-state-warn-primary); --lc-soft: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); --lc-border: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, transparent); }
.lc-subject-red { --lc-accent: var(--dsw-alias-state-error-primary); --lc-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); --lc-border: color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent); }
.lc-subject-badge { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 999px; background: var(--lc-soft, var(--dsw-alias-bg-module-platform)); color: var(--lc-accent, var(--dsw-alias-label-secondary)); font-size: 10px; font-weight: 600; }
.lc-subject-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--lc-accent, currentColor); }

/* Modal, toast */
.lc-modal-layer { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 28px; background: var(--dsw-alias-bg-mask-1); backdrop-filter: blur(4px); }
.lc-modal { display: flex; flex-direction: column; width: 100%; max-height: min(88vh, 900px); border: var(--lc-border); border-radius: 20px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 24px 80px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent); overflow: hidden; }
.lc-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 22px 12px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-modal-head h2 { margin: 0; font-size: 20px; letter-spacing: -.02em; }
.lc-modal-head p { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.lc-modal-body { flex: 1; min-height: 0; padding: 18px 22px; overflow-y: auto; }
.lc-modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 14px 22px; border-top: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }
.lc-student-modal { max-width: 520px; }
.lc-toast { position: fixed; right: 22px; bottom: 22px; z-index: 200; display: flex; align-items: center; gap: 9px; max-width: 420px; padding: 10px 10px 10px 12px; border: var(--lc-border); border-radius: 12px; background: var(--dsw-alias-toast-bg, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-toast-label, var(--dsw-alias-label-primary)); box-shadow: var(--lc-shadow); font-size: 12px; animation: lc-toast-in .25s ease; }
.lc-toast-icon { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-toast-error .lc-toast-icon { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); color: var(--dsw-alias-state-error-primary); }
.lc-toast-close { display: grid; place-items: center; width: 22px; height: 22px; border: 0; border-radius: 6px; background: none; color: inherit; opacity: .6; }
.lc-toast-close:hover { background: var(--dsw-alias-interactive-bg-hover); opacity: 1; }
@keyframes lc-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

/* Form */
.lc-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.lc-field > span { font-size: 11.5px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.lc-field input, .lc-field textarea, .lc-inline-input input { width: 100%; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); outline: 0; font-size: 13px; resize: vertical; }
.lc-field input:focus, .lc-field textarea:focus, .lc-inline-input input:focus { border-color: var(--dsw-alias-border-selected); }
.lc-field textarea { min-height: 64px; line-height: 1.6; }
.lc-color-row { display: flex; gap: 9px; }
.lc-color-dot { width: 24px; height: 24px; border: 2px solid transparent; border-radius: 50%; }
.lc-color-dot.is-active { border-color: var(--dsw-alias-label-primary); box-shadow: 0 0 0 2px var(--dsw-alias-bg-base); }
.lc-segment { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
.lc-segment button { height: 28px; padding: 0 11px; border: 0; border-radius: 7px; background: none; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.lc-segment button.is-active { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 4px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent); }

/* Today */
.lc-welcome-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(320px, .9fr); gap: 14px; margin-bottom: 14px; }
.lc-welcome { position: relative; display: flex; justify-content: space-between; min-height: 260px; padding: 26px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 22px; overflow: hidden; background: radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, var(--dsw-static-violet-400) 15%, transparent), transparent 55%), radial-gradient(90% 100% at 0% 100%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent), transparent 55%), var(--dsw-alias-bg-layer-1); }
.lc-welcome::after { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: radial-gradient(color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent) 0.6px, transparent 0.6px); background-size: 18px 18px; opacity: .4; mask-image: linear-gradient(to right, black, transparent 70%); }
.lc-welcome-copy { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; max-width: 560px; }
.lc-welcome-kicker { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; letter-spacing: .05em; }
.lc-live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.lc-welcome h1, .lc-welcome h2 { margin: 12px 0 8px; font-size: clamp(28px, 3vw, 40px); line-height: 1.1; letter-spacing: -.045em; font-weight: 650; }
.lc-welcome p { max-width: 460px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.65; }
.lc-welcome-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 22px; }
.lc-welcome-visual { position: relative; z-index: 2; display: grid; place-items: center; width: 190px; flex: 0 0 190px; }
.lc-welcome-visual .lc-ring { background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent); border-radius: 50%; backdrop-filter: blur(6px); }
.lc-visual-orbit { position: absolute; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent); border-radius: 50%; }
.lc-visual-orbit.orbit-a { width: 166px; height: 166px; }
.lc-visual-orbit.orbit-b { width: 220px; height: 220px; border-style: dashed; opacity: .55; }
.lc-visual-chip { position: absolute; display: inline-flex; align-items: center; gap: 4px; padding: 5px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--lc-shadow-soft); font-size: 10px; color: var(--dsw-alias-label-secondary); }
.lc-visual-chip.chip-one { top: 8px; right: -4px; color: var(--dsw-alias-state-warn-primary); }
.lc-visual-chip.chip-two { bottom: 10px; left: -10px; }
.lc-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lc-stat-card { display: flex; flex-direction: column; justify-content: center; min-height: 124px; padding: 15px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); }
.lc-stat-top { display: flex; align-items: center; gap: 7px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-stat-icon { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }
.lc-tone-blue .lc-stat-icon { background: color-mix(in srgb, var(--dsw-static-blue-500) 11%, transparent); color: var(--dsw-static-blue-500); }
.lc-tone-violet .lc-stat-icon { background: color-mix(in srgb, var(--dsw-static-violet-400) 12%, transparent); color: var(--dsw-static-violet-400); }
.lc-tone-green .lc-stat-icon { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-tone-amber .lc-stat-icon { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); color: var(--dsw-alias-state-warn-primary); }
.lc-stat-value { margin-top: 6px; font-size: 30px; line-height: 1; letter-spacing: -.045em; font-weight: 650; }
.lc-stat-value small { margin-left: 3px; font-size: 10px; font-weight: 500; letter-spacing: 0; color: var(--dsw-alias-label-tertiary); }
.lc-stat-hint { margin-top: 6px; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.lc-dashboard-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(300px, .8fr); gap: 14px; margin-bottom: 14px; }
.lc-dashboard-grid.lower { grid-template-columns: 1fr 1fr; }
.lc-demo-banner { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; padding: 11px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 26%, transparent); border-radius: 14px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 7%, transparent); }
.lc-demo-icon { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-state-warn-primary); }
.lc-demo-copy { flex: 1; }
.lc-demo-copy strong { font-size: 11.5px; }
.lc-demo-copy p { margin: 1px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-demo-actions { display: flex; gap: 6px; }
.lc-task-list { display: flex; flex-direction: column; gap: 6px; }
.lc-task-row { display: flex; align-items: center; gap: 11px; width: 100%; padding: 11px 10px; border: 1px solid transparent; border-radius: 11px; background: var(--dsw-alias-bg-layer-1); text-align: left; }
.lc-task-row:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-interactive-bg-hover); }
.lc-task-row.is-review { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 5%, transparent); }
.lc-task-number { display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px; border-radius: 10px; background: var(--lc-soft); color: var(--lc-accent); font-size: 11px; font-weight: 700; }
.lc-task-copy { flex: 1; min-width: 0; }
.lc-task-meta { display: flex; align-items: center; gap: 5px; margin-bottom: 2px; }
.lc-task-copy > strong { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; }
.lc-task-copy > small { display: block; margin-top: 1px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-task-action { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }
.lc-task-row:hover .lc-task-action { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-overdue-block { margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--dsw-alias-border-l2); }
.lc-plan-footer { display: flex; align-items: center; gap: 14px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-plan-footer-progress { flex: 1; display: flex; align-items: center; gap: 9px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-plan-footer-progress .lc-progress { flex: 1; }
.lc-done-today { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent); }
.lc-done-icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-done-today strong { font-size: 12.5px; }
.lc-done-today p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.lc-week-bars { display: flex; align-items: flex-end; justify-content: space-between; gap: 7px; height: 150px; padding: 10px 2px 0; }
.lc-week-col { display: flex; flex: 1; flex-direction: column; align-items: center; gap: 5px; height: 100%; justify-content: flex-end; }
.lc-week-value { min-height: 12px; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-week-track { display: flex; align-items: flex-end; justify-content: center; width: 100%; height: 118px; }
.lc-week-track span { width: min(26px, 70%); border-radius: 7px 7px 3px 3px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 38%, transparent); transition: height .4s ease; }
.lc-week-col.is-today .lc-week-track span { background: linear-gradient(to top, var(--dsw-alias-state-business-primary), var(--dsw-static-violet-400)); }
.lc-week-label { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-week-col.is-today .lc-week-label { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-week-summary { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-week-summary div { display: flex; flex-direction: column; gap: 2px; }
.lc-week-summary strong { font-size: 17px; letter-spacing: -.03em; }
.lc-week-summary span { font-size: 9.5px; color: var(--dsw-alias-label-tertiary); }
.lc-course-mini-list { display: flex; flex-direction: column; gap: 4px; }
.lc-course-mini { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 6px; border: 0; border-radius: 10px; background: none; text-align: left; }
.lc-course-mini:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-course-mini-icon { display: grid; place-items: center; width: 36px; height: 36px; flex: 0 0 36px; border-radius: 10px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-course-mini-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.lc-course-mini-copy strong { font-size: 12px; font-weight: 600; }
.lc-course-mini-copy small { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-course-mini-value { font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.lc-weak-list { display: flex; flex-direction: column; gap: 9px; }
.lc-weak-row { display: grid; grid-template-columns: minmax(84px, 1.1fr) minmax(70px, 1fr) 34px; align-items: center; gap: 8px; }
.lc-weak-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.lc-weak-bar { height: 5px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); }
.lc-weak-bar span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--dsw-alias-state-error-primary), var(--dsw-alias-state-warn-primary)); }
.lc-weak-score { text-align: right; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.lc-subhead { display: flex; align-items: center; gap: 6px; margin: 14px 0 8px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; }
.lc-recent-list { display: flex; flex-direction: column; gap: 2px; }
.lc-recent-row { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 4px; border: 0; border-radius: 8px; background: none; text-align: left; }
.lc-recent-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-recent-score { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; font-size: 10px; font-weight: 700; }
.lc-recent-score.is-pass { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-recent-score.is-fail { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }
.lc-recent-copy { flex: 1; min-width: 0; }
.lc-recent-copy strong { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; }
.lc-recent-copy small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-soft-empty { display: flex; align-items: center; justify-content: center; gap: 7px; padding: 22px 10px; border-radius: 12px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 11.5px; text-align: center; }
.lc-soft-empty.tall { flex-direction: column; padding: 32px 18px; }
.lc-soft-empty p { max-width: 300px; margin: 0; }
.lc-onboarding-card { display: flex; align-items: center; gap: 36px; padding: 28px; border: var(--lc-border); border-radius: 22px; background: radial-gradient(110% 100% at 0% 0%, color-mix(in srgb, var(--dsw-static-violet-400) 13%, transparent), transparent 55%), var(--dsw-alias-bg-layer-1); }
.lc-onboarding-card.compact { max-width: 760px; margin: 60px auto; }
.lc-onboarding-art { position: relative; display: grid; place-items: center; width: 210px; height: 210px; flex: 0 0 210px; }
.lc-art-orbit { position: absolute; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, transparent); border-radius: 50%; }
.lc-art-orbit.orbit-one { width: 130px; height: 130px; }
.lc-art-orbit.orbit-two { width: 172px; height: 172px; border-style: dashed; opacity: .65; }
.lc-art-orbit.orbit-three { width: 208px; height: 208px; opacity: .35; }
.lc-art-book { display: grid; place-items: center; width: 88px; height: 88px; border-radius: 26px; background: linear-gradient(135deg, var(--dsw-alias-state-business-primary), var(--dsw-static-violet-400)); color: var(--dsw-alias-label-on-color, #fff); box-shadow: 0 18px 36px color-mix(in srgb, var(--dsw-alias-state-business-primary) 26%, transparent); transform: rotate(-4deg); }
.lc-art-spark { position: absolute; color: var(--dsw-alias-state-business-primary); }
.lc-art-spark.spark-a { top: 24px; right: 30px; }
.lc-art-spark.spark-b { bottom: 34px; left: 28px; color: var(--dsw-static-violet-400); }
.lc-onboarding-copy h2 { margin: 4px 0 8px; font-size: 27px; letter-spacing: -.04em; }
.lc-onboarding-copy p { max-width: 560px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.7; }
.lc-onboarding-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.lc-onboarding-points { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 18px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-onboarding-points span { display: inline-flex; align-items: center; gap: 4px; }
.lc-feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 14px; }
.lc-feature { padding: 18px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); }
.lc-feature-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-state-business-primary); }
.lc-feature h3 { margin: 11px 0 4px; font-size: 13px; }
.lc-feature p { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }
@media (max-width: 900px) { .lc-mode-pill { display: none; } }
@media (max-width: 720px) { .lc-student-menu-wrap { display: none; } }
`
