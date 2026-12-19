/**
 * AI assessment (English) — staged layout: calibration chat → level test →
 * full-width report. Theme-token only: no Tailwind, no external fonts.
 *
 * One scroll region per active stage: the stage flexes to the wizard modal's
 * remaining height, the stage body scrolls, and the composer/actions are pinned
 * inside the stage so the modal body itself never scrolls for this step.
 */
export const ASSESSMENT_CSS = String.raw`
/* ── Wizard integration: the assessment step owns the modal body height ─
 * The wizard steps bar is replaced by the assessment's own 1→2 indicator, so
 * the whole step (header + one scroll stage + coverage) fits the modal.
 * The modal body must never scroll for this step: the stage below is the only
 * scroll region, with the composer/actions pinned inside it.                */
.lc-wizard-modal .lc-modal-body:has(.lc-ai) { overflow: hidden; }
.lc-wizard:has(.lc-ai) .lc-wizard-steps { display: none; }

/* ── AI assessment shell ─────────────────────────────────────────────── */
.lc-ai {
  display: flex; flex-direction: column; gap: 8px;
  width: 100%; min-height: 0; overflow: hidden;
  height: clamp(360px, calc(88vh - 130px), 640px);
  max-height: 100%;
}
.lc-ai-head {
  display: flex; align-items: center; flex-wrap: wrap; gap: 10px;
  flex: 0 0 auto;
  padding: 9px 12px; border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--lc-radius-sm); background: var(--dsw-alias-bg-layer-1);
}
.lc-ai-head-main { display: flex; align-items: center; gap: 9px; flex: 1 1 300px; min-width: 0; }
.lc-ai-head-mark {
  display: grid; place-items: center; width: 32px; height: 32px; flex: 0 0 32px;
  border-radius: 10px; color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}
.lc-ai-head-copy { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
.lc-ai-head-copy strong { font-size: 13.5px; letter-spacing: -.01em; }
.lc-ai-head-copy small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-ai-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 3px; }
.lc-ai-meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 3px; }
.lc-ai-chip {
  padding: 2px 7px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary); font-size: 10.5px; white-space: nowrap;
}
.lc-ai-chip.is-track { color: var(--dsw-alias-state-business-primary); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, transparent); }
.lc-ai-chip.is-starter { color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); font-weight: 600; }
.lc-ai-steps { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.lc-ai-step {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px;
  border-radius: 999px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap;
}
.lc-ai-step em { font-style: normal; font-weight: 700; }
.lc-ai-step.is-done { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent); }
.lc-ai-step.is-active { color: var(--dsw-alias-state-business-primary); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent); }
.lc-ai-step-sep { color: var(--dsw-alias-label-tertiary); }
.lc-ai-head-stats { display: flex; align-items: center; flex-wrap: wrap; gap: 13px; }
.lc-ai-stat { display: flex; flex-direction: column; line-height: 1.2; }
.lc-ai-stat > span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; }
.lc-ai-stat > strong { font-size: 13px; }
.lc-ai-stat > strong small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 500; }
.lc-ai-head-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.lc-ai-finish-hint { max-width: 170px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; }
.lc-ai-hint { flex: 0 0 auto; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }

/* ── Stage area / stage / pinned chrome ──────────────────────────────── */
.lc-ai-stage-area { position: relative; flex: 1 1 auto; min-height: 0; display: flex; }
.lc-ai-stage {
  display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--lc-radius-sm);
  background: var(--dsw-alias-bg-layer-1); overflow: hidden;
}
.lc-ai-stage-toolbar {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
  flex: 0 0 auto; padding: 8px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-module-platform) 60%, transparent);
}
.lc-ai-stage-toolbar strong { font-size: 12.5px; font-weight: 650; }
.lc-ai-stage-toolbar small {
  flex: 0 1 auto; min-width: 0; max-width: 46%; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 10.5px;
}
.lc-ai-toolbar-action { margin-left: auto; }
.lc-ai-pane-icon {
  display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px;
  border-radius: 8px; color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}
.lc-ai-stage-foot {
  display: flex; flex-direction: column; gap: 7px;
  flex: 0 0 auto; padding: 9px 12px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
}
.lc-ai-foot-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.lc-ai-foot-row small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; }

/* ── Coach transcript (chat stage body / drawer body) ────────────────── */
.lc-ai-transcript {
  display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto;
  min-height: 0; overflow-y: auto; padding: 12px;
  overscroll-behavior: contain;
}
.lc-ai-msg { display: flex; align-items: flex-start; gap: 7px; max-width: 100%; }
.lc-ai-msg.is-learner { align-self: flex-end; flex-direction: row-reverse; }
.lc-ai-avatar {
  display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px;
  border-radius: 50%; color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent);
}
.lc-ai-msg.is-learner .lc-ai-avatar {
  color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-module-platform);
}
.lc-ai-bubble {
  min-width: 0; padding: 8px 11px; border-radius: 12px;
  border-top-left-radius: 4px;
  background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-primary);
  font-size: 13.5px; line-height: 1.62; overflow-wrap: anywhere;
}
.lc-ai-msg.is-learner .lc-ai-bubble {
  border-top-left-radius: 12px; border-top-right-radius: 4px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);
}
.lc-ai-msg.is-error .lc-ai-bubble {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
}
.lc-ai-bubble p { margin: 0 0 6px; }
.lc-ai-bubble p:last-child { margin-bottom: 0; }
.lc-ai-bubble ul, .lc-ai-bubble ol { margin: 4px 0 8px; padding-left: 18px; }
.lc-ai-bubble li { margin: 2px 0; }
.lc-ai-bubble strong { font-weight: 700; }
.lc-ai-bubble code {
  padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-bg-base);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px;
}
.lc-ai-cursor {
  display: inline-block; width: 6px; height: 12px; margin-left: 2px; vertical-align: -1px;
  background: var(--dsw-alias-state-business-primary); animation: lc-ai-blink 1s steps(2) infinite;
}
@keyframes lc-ai-blink { 50% { opacity: 0; } }
.lc-ai-typing { display: inline-flex; align-items: center; gap: 4px; padding: 3px 2px; }
.lc-ai-typing i {
  width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-label-tertiary);
  animation: lc-ai-typing 1.1s ease-in-out infinite;
}
.lc-ai-typing i:nth-child(2) { animation-delay: .15s; }
.lc-ai-typing i:nth-child(3) { animation-delay: .3s; }
@keyframes lc-ai-typing { 0%, 80%, 100% { transform: translateY(0); opacity: .45; } 40% { transform: translateY(-4px); opacity: 1; } }
.lc-ai-empty {
  display: flex; align-items: center; flex-wrap: wrap; gap: 7px; padding: 14px 4px;
  color: var(--dsw-alias-label-tertiary); font-size: 12px;
}

/* ── Composer (pinned inside the stage foot) ─────────────────────────── */
.lc-ai-composer { display: flex; flex-direction: column; gap: 7px; flex: 0 0 auto; }
.lc-ai-composer.is-embedded { padding: 0; border-top: 0; }
.lc-ai-composer textarea {
  width: 100%; min-height: 52px; max-height: 112px; resize: vertical;
  padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font-size: 13.5px; line-height: 1.55;
}
.lc-ai-composer textarea::placeholder { color: var(--dsw-alias-label-tertiary); }
.lc-ai-composer textarea:focus-visible { border-color: var(--dsw-alias-border-selected); }
.lc-ai-composer-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.lc-ai-composer-row small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }

/* ── Test stage body: item card / grading results ────────────────────── */
.lc-ai-test-body {
  display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto;
  min-height: 0; overflow-y: auto; padding: 12px;
  overscroll-behavior: contain;
}
.lc-ai-item { display: flex; flex-direction: column; gap: 9px; }
.lc-ai-item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.lc-ai-item-title { margin: 0; font-size: 15px; letter-spacing: -.02em; }
.lc-ai-instructions { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; }
.lc-ai-passage {
  padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
  background: var(--dsw-alias-bg-module-platform); font-size: 13.5px; line-height: 1.7;
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.lc-ai-text-line { white-space: pre-wrap; }
.lc-ai-code-block {
  margin: 6px 0; padding: 10px 12px; border-radius: 9px;
  border: 1px solid #333a45; background: #1e1e1e;
  color: #d4d4d4;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; overflow-x: auto;
  tab-size: 2;
}
/* VS Code Dark+ token colors, kept dark in both themes like an editor pane. */
.lc-code-tok-keyword { color: #c586c0; }
.lc-code-tok-variable { color: #9cdcfe; }
.lc-code-tok-type { color: #4ec9b0; }
.lc-code-tok-function { color: #dcdcaa; }
.lc-code-tok-string { color: #ce9178; }
.lc-code-tok-number { color: #b5cea8; }
.lc-code-tok-comment { color: #6a9955; font-style: italic; }
.lc-code-tok-directive { color: #c586c0; }
.lc-code-tok-operator { color: #d4d4d4; }
.lc-ai-choice > span:last-child { white-space: pre-wrap; }
.lc-ai-passage-label {
  display: block; margin-bottom: 4px; color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase;
}
.lc-ai-audio {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  border: 1px dashed var(--dsw-alias-border-l3); border-radius: 10px; background: var(--dsw-alias-bg-base);
}
.lc-ai-audio-btn {
  display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px;
  border: 0; border-radius: 50%; background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-bg-base);
}
.lc-ai-audio-btn.is-playing { background: var(--dsw-alias-state-warn-primary); animation: lc-ai-pulse 1.2s ease-in-out infinite; }
@keyframes lc-ai-pulse { 50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent); } }
.lc-ai-audio-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lc-ai-audio-copy strong { font-size: 13px; }
.lc-ai-audio-copy small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-ai-q {
  display: flex; flex-direction: column; gap: 6px; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base);
}
.lc-ai-q-head { display: flex; align-items: baseline; gap: 6px; }
.lc-ai-q-no {
  display: grid; place-items: center; width: 18px; height: 18px; flex: 0 0 18px;
  border-radius: 6px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 600;
  transform: translateY(2px);
}
.lc-ai-q-prompt { margin: 0; font-size: 13.5px; line-height: 1.55; white-space: pre-wrap; }
.lc-ai-q-points { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-ai-choices { display: flex; flex-direction: column; gap: 5px; }
.lc-ai-choice {
  display: flex; align-items: flex-start; gap: 7px; padding: 6px 8px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary);
  font-size: 13px; line-height: 1.45; cursor: pointer;
  transition: border-color .14s ease, background .14s ease;
}
.lc-ai-choice:hover { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-interactive-bg-hover); }
.lc-ai-choice.is-selected { border-color: var(--dsw-alias-state-business-primary); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
.lc-ai-choice input { margin: 2px 0 0; accent-color: var(--dsw-alias-state-business-primary); }
.lc-ai-choice-letter { flex: 0 0 16px; color: var(--dsw-alias-label-tertiary); font-weight: 700; }
.lc-ai-input, .lc-ai-textarea {
  width: 100%; padding: 7px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font-size: 13.5px; line-height: 1.55;
}
.lc-ai-textarea { min-height: 92px; resize: vertical; }
.lc-ai-input:focus-visible, .lc-ai-textarea:focus-visible { border-color: var(--dsw-alias-border-selected); }
.lc-ai-input.is-code, .lc-ai-textarea.is-code {
  min-height: 84px; resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px; line-height: 1.6; tab-size: 2;
  white-space: pre; overflow-x: auto;
}
.lc-ai-textarea.is-code { min-height: 170px; }
.lc-ai-code-hint { display: flex; align-items: flex-start; gap: 5px; margin: -2px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.5; }
.lc-ai-code-hint .lc-icon { margin-top: 1px; color: var(--dsw-alias-state-business-primary); }
.lc-ai-wordcount { display: flex; justify-content: space-between; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-ai-wordcount em { font-style: normal; color: var(--dsw-alias-label-secondary); }

/* Per-question result + item result */
.lc-ai-q.is-graded { border-color: color-mix(in srgb, var(--dsw-alias-border-l3) 70%, transparent); }
.lc-ai-q-result {
  display: flex; align-items: flex-start; gap: 6px; padding: 7px 9px; border-radius: 7px;
  font-size: 12px; line-height: 1.5;
}
.lc-ai-q-result.is-correct { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-ai-q-result.is-wrong { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); color: var(--dsw-alias-state-error-primary); }
.lc-ai-q-result > div { min-width: 0; }
.lc-ai-q-result strong { display: block; font-size: 11.5px; }
.lc-ai-q-result p { margin: 1px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.lc-ai-item-result {
  display: flex; flex-direction: column; gap: 7px; padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px; background: var(--dsw-alias-bg-module-platform);
}
.lc-ai-item-result.is-good {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent);
}
.lc-ai-item-result.is-mid {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 26%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, transparent);
}
.lc-ai-item-result.is-low {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 5%, transparent);
}
.lc-ai-item-result-head { display: flex; align-items: center; gap: 10px; }
.lc-ai-item-result-head > div { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lc-ai-item-result-head > div > strong { color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-ai-item-score { font-size: 24px; font-weight: 700; letter-spacing: -.04em; line-height: 1; }
.lc-ai-item-score small { margin-left: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 500; }
.lc-ai-item-comment { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.55; }
.lc-ai-action-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.lc-ai-script {
  margin: 0; padding: 9px 11px; border-radius: 9px; border: 1px dashed var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary);
  font-size: 13.5px; line-height: 1.65; white-space: pre-wrap;
}

/* Skeleton / loading / inline error */
.lc-ai-skeleton { display: flex; flex-direction: column; gap: 9px; padding: 6px 2px 14px; }
.lc-ai-skeleton-line {
  height: 11px; border-radius: 6px;
  background: linear-gradient(90deg,
    var(--dsw-alias-bg-module-platform) 0%,
    color-mix(in srgb, var(--dsw-alias-bg-module-platform) 45%, var(--dsw-alias-bg-layer-1)) 50%,
    var(--dsw-alias-bg-module-platform) 100%);
  background-size: 200% 100%;
  animation: lc-ai-shimmer 1.4s ease-in-out infinite;
}
.lc-ai-skeleton-line:nth-child(2) { width: 86%; animation-delay: .1s; height: 22px; }
.lc-ai-skeleton-line:nth-child(3) { width: 68%; animation-delay: .2s; }
.lc-ai-skeleton-line:nth-child(4) { width: 92%; animation-delay: .3s; height: 44px; }
@keyframes lc-ai-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.lc-ai-loading { display: flex; flex-direction: column; gap: 8px; padding: 6px 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.lc-ai-loading > span { display: inline-flex; align-items: center; gap: 7px; }
.lc-ai-error {
  display: flex; align-items: flex-start; gap: 8px; padding: 9px 11px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);
  border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, transparent);
  color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 1.5;
}
.lc-ai-error > div { flex: 1; min-width: 0; }
.lc-ai-error strong { display: block; font-size: 11.5px; }
.lc-ai-error p { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); }
.lc-ai-error .lc-btn { flex: 0 0 auto; }

/* ── Transition card (chat → test) ───────────────────────────────────── */
.lc-ai-transition {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 8px; flex: 1 1 auto; min-height: 0; padding: 24px 18px; text-align: center;
  overflow-y: auto;
}
.lc-ai-transition-icon {
  display: grid; place-items: center; width: 52px; height: 52px; border-radius: 16px;
  color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent);
}
.lc-ai-transition h3 { margin: 0; font-size: 18px; letter-spacing: -.02em; }
.lc-ai-transition p { max-width: 440px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.6; }
.lc-ai-transition-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 4px; }
.lc-ai-transition small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }

/* ── Coach drawer (test stage, one scroll region) ────────────────────── */
.lc-ai-drawer {
  position: absolute; inset: 0; z-index: 6; display: flex; justify-content: flex-end;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent);
  backdrop-filter: blur(2px); border-radius: var(--lc-radius-sm);
  animation: lc-ai-drawer-in .16s ease;
}
@keyframes lc-ai-drawer-in { from { opacity: 0; } to { opacity: 1; } }
.lc-ai-drawer-panel {
  display: flex; flex-direction: column; width: min(560px, 100%); height: 100%; min-width: 0;
  background: var(--dsw-alias-bg-layer-1);
  border-left: 1px solid var(--dsw-alias-border-l2);
  border-radius: 0 var(--lc-radius-sm) var(--lc-radius-sm) 0;
  box-shadow: -18px 0 48px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  overflow: hidden;
}
.lc-ai-drawer-head {
  display: flex; align-items: center; gap: 8px; flex: 0 0 auto;
  padding: 9px 12px; border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-module-platform) 60%, transparent);
}
.lc-ai-drawer-head strong { font-size: 12.5px; }
.lc-ai-drawer-close { margin-left: auto; }

/* ── Report stage (full width, one scroll region) ────────────────────── */
.lc-ai-report-scroll {
  display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0;
  overflow-y: auto; padding: 12px; overscroll-behavior: contain;
}
.lc-ai-report { display: flex; flex-direction: column; gap: 12px; }
.lc-ai-report-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.lc-ai-report-note { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.5; }
.lc-ai-report-coach {
  display: flex; flex-direction: column; gap: 8px; padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--lc-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
}
.lc-ai-coach-summary { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.lc-ai-coach-summary .lc-btn { margin-left: auto; }
.lc-ai-report-transcript { display: flex; flex-direction: column; gap: 10px; }

/* ── Verdict ─────────────────────────────────────────────────────────── */
.lc-ai-verdict { display: flex; flex-direction: column; gap: 10px; }
.lc-ai-verdict-head {
  display: flex; align-items: center; gap: 12px; padding: 12px;
  border-radius: 11px; background: var(--dsw-alias-bg-module-platform);
}
.lc-ai-verdict-overall {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  width: 68px; height: 68px; flex: 0 0 68px; border-radius: 18px;
  background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base);
}
.lc-ai-verdict-overall strong { font-size: 24px; letter-spacing: -.04em; line-height: 1; }
.lc-ai-verdict-overall small { margin-top: 3px; font-size: 10.5px; opacity: .78; }
.lc-ai-verdict-summary { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13.5px; line-height: 1.6; }
.lc-ai-dims { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.lc-ai-dim { padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); }
.lc-ai-dim-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.lc-ai-dim-head strong { color: var(--dsw-alias-label-primary); font-size: 12.5px; }
.lc-ai-dim .lc-progress { height: 4px; margin-top: 5px; }
.lc-ai-dim > small { display: block; margin-top: 4px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }
.lc-ai-list { display: flex; flex-direction: column; gap: 4px; }
.lc-ai-list-title { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; }
.lc-ai-list ul { margin: 0; padding-left: 16px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
.lc-ai-list li { margin: 2px 0; }
.lc-ai-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.lc-ai-tag { padding: 3px 8px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-ai-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; align-items: center; }

/* ── Level override / ended / caps / answers (second pass) ───────────── */
.lc-ai-level-fix {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
  background: var(--dsw-alias-bg-base); font-size: 12px;
}
.lc-ai-level-fix label { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.lc-ai-level-fix select {
  height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font-size: 13px;
}
.lc-ai-level-note { flex-basis: 100%; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.5; }
.lc-ai-composer-ended {
  display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 22%, transparent);
  border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent);
  color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55;
}
.lc-ai-composer-ended > div { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.lc-ai-composer-ended strong { color: var(--dsw-alias-label-primary); font-size: 12.5px; }
.lc-ai-cap-note {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 9px; border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent);
  color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.45;
}
.lc-ai-cap-inline { color: var(--dsw-alias-state-warn-primary); font-size: 10.5px; line-height: 1.4; }
.lc-ai-correct-answer { color: var(--dsw-alias-state-success-primary); font-weight: 600; }
.lc-ai-reference { margin-top: 5px; font-size: 11.5px; }
.lc-ai-reference summary { cursor: pointer; color: var(--dsw-alias-state-business-primary); font-size: 11.5px; }
.lc-ai-reference p { margin: 4px 0 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.lc-ai-resume-note {
  display: flex; align-items: center; flex-wrap: wrap; gap: 7px; padding: 7px 10px;
  flex: 0 0 auto;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, transparent);
  border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary); font-size: 12px;
}
.lc-ai-resume-note .lc-text-link { margin-left: auto; }

/* ── Rubric / level definition / background (assessment report) ─────── */
.lc-ai-background {
  display: flex; flex-direction: column; gap: 2px; padding: 9px 11px;
  border-left: 3px solid var(--dsw-alias-state-business-primary);
  border-radius: 0 8px 8px 0; background: var(--dsw-alias-bg-module-platform);
}
.lc-ai-background p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.lc-ai-level-definition {
  display: flex; flex-direction: column; gap: 6px; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
  background: var(--dsw-alias-bg-base);
}
.lc-ai-level-definition > strong { font-size: 14px; }
.lc-ai-rubric { display: flex; flex-direction: column; gap: 10px; }
.lc-ai-rubric-level {
  display: flex; flex-direction: column; gap: 6px; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
  background: var(--dsw-alias-bg-base);
}
.lc-ai-rubric-level h3 { margin: 0; font-size: 14px; }
.lc-ai-rubric-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; }
.lc-ai-rubric-cols > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lc-ai-rubric-cols ul { margin: 2px 0 0; padding-left: 16px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.lc-ai-rubric-topics { display: flex; flex-direction: column; gap: 5px; padding-top: 5px; border-top: 1px solid var(--dsw-alias-border-l2); }

/* ── AI outline (also reused by PlanWizard outline step) ─────────────── */
.lc-ai-outline { display: flex; flex-direction: column; gap: 10px; }
.lc-ai-outline-title { margin: 0; font-size: 17px; letter-spacing: -.025em; }
.lc-ai-outline-diagnosis { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13.5px; line-height: 1.6; }
.lc-ai-outline-rhythm {
  display: flex; align-items: flex-start; gap: 7px; padding: 9px 11px; border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.55;
}
.lc-ai-module { border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); overflow: hidden; }
.lc-ai-module-head {
  display: flex; align-items: baseline; gap: 8px; padding: 8px 11px;
  border-bottom: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-module-platform);
}
.lc-ai-module-head > span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 600; }
.lc-ai-module-head strong { min-width: 0; font-size: 13px; }
.lc-ai-module-head small { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-ai-module-goal { margin: 0; padding: 7px 11px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.5; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-ai-lessons { display: flex; flex-direction: column; }
.lc-ai-lesson { display: flex; flex-direction: column; gap: 2px; padding: 7px 11px; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 60%, transparent); }
.lc-ai-lesson:first-child { border-top: 0; }
.lc-ai-lesson strong { font-size: 13px; }
.lc-ai-lesson small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.5; }
.lc-ai-lesson em { color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-style: normal; }

/* ── Coverage strip (always visible under the stage) ─────────────────── */
.lc-ai-coverage {
  display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px;
  flex: 0 0 auto; padding: 8px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--lc-radius-sm); background: var(--dsw-alias-bg-layer-1);
}
.lc-ai-cov { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lc-ai-cov-head { display: flex; justify-content: space-between; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-ai-cov-head em { color: var(--dsw-alias-label-tertiary); font-style: normal; }

/* ── Locked / boot states ────────────────────────────────────────────── */
.lc-ai-locked {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  flex: 1 1 auto; padding: 24px 18px; text-align: center;
}
.lc-ai-locked-icon {
  display: grid; place-items: center; width: 44px; height: 44px; border-radius: 13px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);
  color: var(--dsw-alias-state-warn-primary);
}
.lc-ai-locked h3 { margin: 0; font-size: 16px; }
.lc-ai-locked p { max-width: 480px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.6; }
.lc-ai-locked-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.lc-ai-boot { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; flex: 1 1 auto; padding: 24px 18px; color: var(--dsw-alias-label-secondary); text-align: center; }
.lc-ai-boot h3 { margin: 0; font-size: 15px; color: var(--dsw-alias-label-primary); }
.lc-ai-boot p { margin: 0; font-size: 12px; }

/* ── Speaking answer control ──────────────────────────────────────────── */
.lc-ai-speaking {
  display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; padding: 9px 10px;
  border: 1px dashed var(--dsw-alias-border-l3); border-radius: 9px;
  background: var(--dsw-alias-bg-base);
}
.lc-ai-speaking-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.lc-ai-speaking-row small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }
.lc-ai-speaking-live { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-state-business-primary); font-size: 11.5px; }
.lc-ai-speaking-live.is-record { color: var(--dsw-alias-state-error-primary); }
.lc-ai-speaking-audio { width: 100%; height: 34px; }
.lc-ai-media-note {
  display: flex; align-items: flex-start; gap: 5px; color: var(--dsw-alias-label-secondary);
  font-size: 10.5px; line-height: 1.45;
}
.lc-ai-live-dot {
  width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: currentColor;
  animation: lc-ai-live 1s ease-in-out infinite;
}
@keyframes lc-ai-live { 50% { opacity: .3; transform: scale(.8); } }

/* ── Responsive ──────────────────────────────────────────────────────── */
@media (max-width: 1060px) {
  .lc-ai-head-actions { margin-left: 0; width: 100%; justify-content: flex-end; }
  .lc-ai-head-stats { flex: 1 1 auto; }
  .lc-ai-coverage { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .lc-ai-dims { grid-template-columns: 1fr; }
  .lc-ai-drawer-panel { width: 100%; border-left: 0; border-radius: var(--lc-radius-sm); }
}
@media (max-width: 680px) {
  .lc-ai-coverage { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lc-ai-head { gap: 8px; }
  .lc-ai-finish-hint { max-width: none; }
  .lc-ai-stage-toolbar small { display: none; }
  .lc-ai-verdict-head { flex-direction: column; align-items: flex-start; }
  .lc-ai-item-result-head { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .lc-ai *, .lc-ai *::before, .lc-ai *::after { animation-duration: .001ms !important; transition-duration: .001ms !important; }
}

/* ── Compact wizard chrome for the assessment step ───────────────────── */
.lc-wizard-modal .lc-modal-head { padding: 13px 22px 11px; }
.lc-wizard-modal .lc-modal-head h2 { font-size: 17px; letter-spacing: -.01em; }
.lc-wizard-modal .lc-modal-head p { display: none; }
.lc-ai .lc-ai-coverage { margin-top: -2px; padding: 6px 12px; }
.lc-ai-head-actions { gap: 6px; }
.lc-ai-head-actions .lc-btn { white-space: nowrap; }

/* ── Grading appeal ──────────────────────────────────────────────────── */
.lc-ai-appeal { display: flex; flex-direction: column; gap: 6px; }
.lc-ai-appeal-note { color: var(--dsw-alias-state-success-primary); font-size: 10.5px; }
.lc-ai-appeal-box { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.lc-ai-appeal-box textarea {
  width: 100%; min-height: 54px; resize: vertical; padding: 7px 9px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font-size: 12.5px; line-height: 1.5;
}
.lc-ai-appeal-actions { display: flex; justify-content: flex-end; gap: 8px; }
.lc-ai-report-next { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 14px 0 10px; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-selected); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent); }
.lc-ai-report-next > div { min-width: 0; }
.lc-ai-report-next strong { display: block; font-size: 12.5px; }
.lc-ai-report-next p { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; }
.lc-ai-report-next .lc-btn { flex: 0 0 auto; }
.lc-ai-choice.is-unsure { margin-top: 4px; border-style: dashed; color: var(--dsw-alias-label-tertiary); }
.lc-ai-choice.is-unsure .lc-ai-choice-letter { color: var(--dsw-alias-label-tertiary); }
.lc-ai-module-project { margin: 6px 0 8px; padding: 8px 10px; border-left: 2px solid var(--dsw-alias-state-business-primary); border-radius: 0 8px 8px 0; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, transparent); }
.lc-ai-module-project span { display: block; color: var(--dsw-alias-state-business-primary); font-size: 8.5px; letter-spacing: .06em; }
.lc-ai-module-project p { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.55; }
.lc-ov-project { display: flex; align-items: flex-start; gap: 6px; margin: 6px 0 8px; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; }
.lc-ov-project > div { min-width: 0; }
.lc-ov-project span { display: block; color: var(--dsw-alias-state-business-primary); font-size: 8.5px; }
.lc-ov-project p { margin: 2px 0 0; }
`
