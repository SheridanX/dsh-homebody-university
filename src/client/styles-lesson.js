export const LESSON_CSS = String.raw`/* Lesson workspace */
.lc-lesson-page { max-width: 1460px; }
.lc-lesson-top { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
.lc-back-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; padding: 0; }
.lc-back-link:hover { color: var(--dsw-alias-label-primary); }
.lc-lesson-crumbs { display: flex; align-items: center; gap: 5px; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-rot-270 { transform: rotate(-90deg); opacity: .5; }
.lc-lesson-top-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.lc-mini-progress { width: 80px; height: 4px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); }
.lc-mini-progress span { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); }
.lc-lesson-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 18px; }
.lc-lesson-head h1 { margin: 4px 0 6px; font-size: clamp(27px, 3vw, 38px); line-height: 1.12; letter-spacing: -.045em; font-weight: 650; }
.lc-lesson-head p { max-width: 720px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.65; }
.lc-concept-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 10px; }
.lc-concept-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 9.5px; }
.lc-try-count { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-lesson-head-mark { display: flex; flex-direction: column; align-items: center; gap: 5px; flex: 0 0 auto; }
.lc-subject-big-icon { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 16px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-lesson-level { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-lesson-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(360px, .85fr); gap: 18px; align-items: start; }
.lc-lesson-reader { min-width: 0; }
.lc-reader { padding: 20px 22px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); }
.lc-reader-intro { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 8px; padding: 11px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); }
.lc-reader-badge { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; padding: 4px 7px; border-radius: 7px; background: var(--lc-soft); color: var(--lc-accent); font-size: 9px; font-weight: 600; }
.lc-reader-intro p { margin: 0; padding-top: 1px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.6; }
.lc-reading-section { display: grid; grid-template-columns: 28px 1fr; gap: 10px; padding: 18px 0; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-reading-section:last-of-type { border-bottom: 0; }
.lc-reading-index { padding-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 600; }
.lc-reading-body h2 { margin: 0 0 6px; font-size: 18px; letter-spacing: -.015em; }
.lc-preserve { white-space: pre-wrap; }
.lc-reading-body p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.8; }
.lc-example-box { margin-top: 9px; padding: 9px 11px; border-left: 2px solid var(--dsw-alias-state-business-primary); border-radius: 0 8px 8px 0; background: var(--dsw-alias-bg-base); }
.lc-example-box p { display: flex; gap: 7px; margin: 0; font-size: 12px; line-height: 1.6; }
.lc-example-box p + p { margin-top: 5px; }
.lc-example-box p span { flex: 0 0 auto; color: var(--dsw-alias-state-business-primary); font-size: 9px; font-weight: 600; padding-top: 2px; }
.lc-tip-line { display: flex; align-items: flex-start; gap: 5px; margin-top: 8px; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.5; }
.lc-tip-line .lc-icon { color: var(--dsw-alias-state-warn-primary); }
.lc-reader-subhead { display: flex; align-items: center; gap: 5px; margin-bottom: 9px; color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; }
.lc-reader-subhead > span { color: var(--dsw-alias-label-tertiary); font-weight: 400; }
.lc-vocab-section { padding: 16px 0; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-vocab-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.lc-vocab-card { position: relative; padding: 9px 28px 9px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); }
.lc-vocab-card > div { display: flex; align-items: baseline; gap: 6px; }
.lc-vocab-card strong { font-size: 12.5px; color: var(--dsw-alias-state-business-primary); }
.lc-vocab-card span { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-vocab-card p { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-vocab-play { position: absolute; top: 9px; right: 7px; display: grid; place-items: center; width: 22px; height: 22px; border: 0; border-radius: 6px; background: none; color: var(--dsw-alias-label-tertiary); }
.lc-vocab-play:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-state-business-primary); }
.lc-vocab-play.is-playing { color: var(--dsw-alias-state-business-primary); animation: lc-pulse 1.2s infinite; }
@keyframes lc-pulse { 50% { opacity: .45; } }
.lc-keypoints { padding-top: 15px; }
.lc-keypoints ul { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; }
.lc-keypoints li { position: relative; padding-left: 15px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.6; }
.lc-keypoints li::before { content: ''; position: absolute; left: 2px; top: 7px; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }

/* Media */
.lc-listening-block, .lc-speaking-block { margin: 8px 0 4px; padding: 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 13px; background: var(--dsw-alias-bg-base); }
.lc-media-head { display: flex; align-items: center; gap: 9px; margin-bottom: 11px; }
.lc-media-icon { display: grid; place-items: center; width: 38px; height: 38px; flex: 0 0 38px; border-radius: 11px; background: color-mix(in srgb, var(--dsw-static-blue-500) 11%, transparent); color: var(--dsw-static-blue-500); }
.lc-media-icon.is-violet { background: color-mix(in srgb, var(--dsw-static-violet-400) 12%, transparent); color: var(--dsw-static-violet-400); }
.lc-media-head > div:nth-child(2) { flex: 1; min-width: 0; }
.lc-media-head h2 { margin: 0; font-size: 14px; }
.lc-media-head p { margin: 1px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-audio-player { display: flex; align-items: center; gap: 10px; padding: 8px 9px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); }
.lc-audio-play { display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px; border: 0; border-radius: 50%; background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-audio-play.is-playing { background: var(--dsw-alias-state-warn-primary); }
.lc-audio-track { display: flex; align-items: center; gap: 2px; flex: 1; height: 28px; overflow: hidden; }
.lc-audio-track span { flex: 1; max-width: 3px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 35%, transparent); }
.lc-audio-play.is-playing + .lc-audio-track span { animation: lc-audio 1s infinite alternate; }
.lc-audio-track span:nth-child(3n) { animation-delay: .2s; }
.lc-audio-track span:nth-child(4n) { animation-delay: .4s; }
@keyframes lc-audio { to { transform: scaleY(.45); opacity: .45; } }
.lc-rate { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-rate input { width: 52px; accent-color: var(--dsw-alias-state-business-primary); }
.lc-voice-row { display: flex; align-items: center; gap: 8px; margin-top: 8px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-voice-row select { max-width: 100%; flex: 1; height: 28px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-voice-hint { margin-top: 5px; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; line-height: 1.45; }
.lc-media-warning { display: flex; align-items: flex-start; gap: 5px; margin-top: 8px; padding: 7px 8px; border-radius: 7px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent); color: var(--dsw-alias-label-secondary); font-size: 9.5px; line-height: 1.5; }
.lc-media-tip { display: flex; align-items: flex-start; gap: 5px; margin-top: 8px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 1.5; }
.lc-media-tip .lc-icon { color: var(--dsw-alias-state-warn-primary); }
.lc-transcript { margin: 8px 0 0; padding: 9px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.7; }
.lc-speak-prompt { margin-bottom: 8px; padding: 9px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.6; }
.lc-target-line { display: flex; align-items: baseline; gap: 8px; padding: 8px 0; border-top: 1px dashed var(--dsw-alias-border-l2); border-bottom: 1px dashed var(--dsw-alias-border-l2); }
.lc-target-line span { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-target-line strong { font-size: 12.5px; color: var(--dsw-static-violet-400); }
.lc-speak-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
.lc-speak-controls .lc-muted { font-size: 9px; }
.lc-recording-live { display: flex; align-items: center; gap: 6px; margin-top: 8px; color: var(--dsw-alias-state-business-primary); font-size: 10px; }
.lc-recording-live.is-record { color: var(--dsw-alias-state-error-primary); }
.lc-recording-live .lc-live-dot { background: currentColor; box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 12%, transparent); animation: lc-pulse 1s infinite; }
.lc-audio { width: 100%; height: 34px; margin-top: 8px; }
.lc-transcript-card { margin-top: 8px; padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); }
.lc-transcript-card > div { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.lc-transcript-card span { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-transcript-card strong { font-size: 10px; color: var(--dsw-alias-state-business-primary); }
.lc-transcript-card p { margin: 0 0 6px; font-size: 11px; }
.lc-self-check { display: flex; align-items: center; gap: 12px; margin-top: 10px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-self-check > span { font-weight: 600; }
.lc-self-check label { display: flex; align-items: center; gap: 4px; }
.lc-self-check input { accent-color: var(--dsw-alias-state-business-primary); }

/* Quiz */
.lc-quiz-rail { min-width: 0; }
.lc-quiz-card { padding: 16px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--lc-shadow-soft); }
.lc-quiz-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.lc-quiz-head h2 { margin: 2px 0 2px; font-size: 19px; letter-spacing: -.02em; }
.lc-quiz-head p { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-quiz-count { display: flex; align-items: baseline; gap: 2px; color: var(--dsw-alias-label-tertiary); }
.lc-quiz-count strong { font-size: 25px; color: var(--dsw-alias-label-primary); letter-spacing: -.04em; }
.lc-quiz-count span { font-size: 10px; }
.lc-quiz-progress { height: 4px; margin: 10px 0 13px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); }
.lc-quiz-progress span { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .25s ease; }
.lc-result-banner { display: flex; align-items: center; gap: 12px; padding: 11px; margin-bottom: 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; }
.lc-result-banner.is-pass { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent); }
.lc-result-banner.is-fail { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 4%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 20%, transparent); }
.lc-result-copy { flex: 1; min-width: 0; }
.lc-result-title { display: flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 650; }
.lc-result-banner.is-pass .lc-result-title { color: var(--dsw-alias-state-success-primary); }
.lc-result-banner.is-fail .lc-result-title { color: var(--dsw-alias-state-error-primary); }
.lc-result-copy p { margin: 2px 0 7px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.5; }
.lc-result-actions { display: flex; flex-wrap: wrap; gap: 4px; }
.lc-concept-result { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
.lc-concept-result-row { display: grid; grid-template-columns: 1fr 1.2fr 32px; align-items: center; gap: 6px; font-size: 9.5px; color: var(--dsw-alias-label-secondary); }
.lc-concept-result-row > div { height: 4px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); }
.lc-concept-result-row > div > span { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-success-primary); }
.lc-concept-result-row > div > span.is-fail { background: var(--dsw-alias-state-error-primary); }
.lc-concept-result-row strong { text-align: right; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-question-list { display: flex; flex-direction: column; gap: 9px; }
.lc-question { padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.lc-question.is-correct { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 3%, transparent); }
.lc-question.is-wrong { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 3%, transparent); }
.lc-question-head { display: flex; align-items: flex-start; gap: 7px; margin-bottom: 8px; }
.lc-q-index { color: var(--dsw-alias-label-tertiary); font-size: 9px; font-weight: 600; padding-top: 2px; }
.lc-q-title { flex: 1; min-width: 0; }
.lc-q-type { display: inline-block; margin-bottom: 2px; color: var(--dsw-alias-label-tertiary); font-size: 8px; letter-spacing: .08em; }
.lc-q-title p { margin: 0; font-size: 11.5px; line-height: 1.55; }
.lc-q-mark { display: grid; place-items: center; width: 20px; height: 20px; flex: 0 0 20px; border-radius: 50%; }
.lc-q-mark.is-correct { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-q-mark.is-wrong { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); }
.lc-options { display: flex; flex-direction: column; gap: 4px; }
.lc-option { display: flex; align-items: center; gap: 7px; width: 100%; padding: 7px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; text-align: left; }
.lc-option:hover:not(:disabled) { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-interactive-bg-hover); }
.lc-option.is-selected { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
.lc-option.is-correct { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
.lc-option.is-wrong { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, transparent); }
.lc-option-letter { display: grid; place-items: center; width: 20px; height: 20px; flex: 0 0 20px; border-radius: 50%; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-option.is-selected .lc-option-letter { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-option.is-correct .lc-option-letter { background: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-bg-base); }
.lc-option > span:nth-child(2) { flex: 1; }
.lc-short-answer textarea { width: 100%; min-height: 62px; padding: 7px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); outline: 0; font-size: 10.5px; line-height: 1.55; resize: vertical; }
.lc-short-answer textarea:focus { border-color: var(--dsw-alias-border-selected); }
.lc-short-answer textarea.is-code { min-height: 140px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; line-height: 1.6; tab-size: 2; white-space: pre; }
.lc-short-meta { margin-top: 6px; padding: 6px 7px; border-radius: 7px; background: var(--dsw-alias-bg-module-platform); }
.lc-short-meta span { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-short-meta p { margin: 1px 0 0; font-size: 10px; line-height: 1.5; }
.lc-explanation { margin-top: 7px; padding-top: 6px; border-top: 1px dashed var(--dsw-alias-border-l2); }
.lc-explanation strong { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-explanation p { margin: 1px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; }
.lc-quiz-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-quiz-hint { display: flex; align-items: flex-start; gap: 4px; color: var(--dsw-alias-label-tertiary); font-size: 9px; line-height: 1.4; }
.lc-quiz-hint .lc-icon { color: var(--dsw-alias-state-business-primary); }

/* Review */
.lc-review { margin-top: 14px; padding: 18px 20px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); }
.lc-review-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.lc-review-head h2 { margin: 2px 0 0; font-size: 20px; }
.lc-review-feedback { display: flex; flex-direction: column; gap: 4px; padding: 9px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
.lc-feedback-line { display: flex; align-items: flex-start; gap: 5px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-feedback-line p { margin: 0; }
.lc-feedback-line .lc-icon { color: var(--dsw-alias-state-business-primary); }
.lc-review-list { display: flex; flex-direction: column; margin-top: 10px; }
.lc-review-row { display: flex; align-items: flex-start; gap: 8px; padding: 9px 0; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-review-index { color: var(--dsw-alias-label-tertiary); font-size: 9px; padding-top: 2px; }
.lc-review-row > div { flex: 1; min-width: 0; }
.lc-review-row strong { display: block; font-size: 11px; font-weight: 550; }
.lc-review-row p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 1.5; }
.lc-review-row p.lc-review-answer { color: var(--dsw-alias-state-error-primary); }
.lc-review-score { color: var(--dsw-alias-label-tertiary); font-size: 9px; }

/* ------------------------------------------------------------------ */
/* AI tutor lesson workspace (chat left, practice opens on demand)     */
/* ------------------------------------------------------------------ */
.lc-tutor-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.lc-tutor-layout.is-quiz-open { grid-template-columns: minmax(0, 1.06fr) minmax(370px, .94fr); }
.lc-tutor-pane { min-width: 0; display: flex; flex-direction: column; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.lc-tutor-pane-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex-wrap: wrap; }
.lc-tutor-pane-title { display: flex; align-items: center; gap: 9px; min-width: 0; }
.lc-tutor-pane-title > div { min-width: 0; display: flex; flex-direction: column; }
.lc-tutor-pane-title strong { font-size: 12.5px; }
.lc-tutor-pane-title small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; margin-top: 1px; }
.lc-tutor-pane-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.lc-tutor-avatar { flex: 0 0 28px; width: 28px; height: 28px; display: inline-grid; place-items: center; border-radius: 9px; color: #fff; background: linear-gradient(135deg, #5b8cff, #8a6bff); box-shadow: 0 4px 12px color-mix(in srgb, #5b8cff 28%, transparent); }
.lc-tutor-chat-scroll { display: flex; flex-direction: column; gap: 14px; padding: 16px 16px 8px; overflow-y: auto; max-height: min(700px, calc(100vh - 300px)); min-height: 360px; }
.lc-tutor-chat-scroll::-webkit-scrollbar { width: 8px; }
.lc-tutor-chat-scroll::-webkit-scrollbar-thumb { background: var(--dsw-alias-border-l2); border-radius: 99px; }
.lc-tutor-message { display: flex; align-items: flex-start; gap: 9px; }
.lc-tutor-message.is-learner { justify-content: flex-end; padding-left: 44px; }
.lc-tutor-message-body { min-width: 0; flex: 1; }
.lc-tutor-message.is-learner .lc-tutor-message-body { flex: 0 1 auto; max-width: 82%; }
.lc-tutor-bubble { padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px 12px 12px 12px; background: var(--dsw-alias-bg-base); font-size: 11.5px; line-height: 1.7; color: var(--dsw-alias-label-primary); }
.lc-tutor-bubble p { margin: 0 0 6px; }
.lc-tutor-bubble p:last-child { margin-bottom: 0; }
.lc-tutor-bubble ul, .lc-tutor-bubble ol { margin: 4px 0 6px; padding-left: 18px; }
.lc-tutor-bubble code { padding: 1px 4px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); font-size: 10.5px; }
.lc-tutor-bubble pre { margin: 6px 0; padding: 8px 10px; overflow-x: auto; border-radius: 8px; background: #1e1e1e; color: #d4d4d4; font-size: 10.5px; line-height: 1.6; }
.lc-tutor-learner-bubble { padding: 8px 12px; border-radius: 12px 12px 4px 12px; background: var(--dsw-alias-state-business-primary); color: #fff; font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; }
.lc-tutor-typing { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10px; padding: 7px 10px; }
.lc-tutor-chat-error { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 11px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 6%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.6; }
.lc-tutor-chat-error > div { display: flex; align-items: flex-start; gap: 6px; }
.lc-tutor-warning { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-top: 10px; padding: 8px 10px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 9px; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.55; }
.lc-tutor-generating { padding: 16px; border: 1px dashed var(--dsw-alias-border-selected); border-radius: 14px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, transparent); }
.lc-tutor-generating-head { display: flex; align-items: center; gap: 8px; font-size: 12px; }
.lc-tutor-generating p { margin: 6px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.6; }
.lc-tutor-skeleton { display: flex; flex-direction: column; gap: 6px; }
.lc-tutor-skeleton span { height: 9px; border-radius: 99px; background: linear-gradient(90deg, var(--dsw-alias-bg-base), color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, var(--dsw-alias-bg-base)), var(--dsw-alias-bg-base)); background-size: 200% 100%; animation: lc-shimmer 1.4s ease infinite; }
.lc-tutor-skeleton span:nth-child(1) { width: 82%; }
.lc-tutor-skeleton span:nth-child(2) { width: 94%; }
.lc-tutor-skeleton span:nth-child(3) { width: 64%; }
@keyframes lc-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.lc-tutor-static { padding: 2px; }
.lc-tutor-compose { border-top: 1px solid var(--dsw-alias-border-l1); padding: 10px 14px 8px; background: var(--dsw-alias-bg-layer-1); }
.lc-tutor-quick { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.lc-tutor-quick-chip { padding: 4px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 99px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 9.5px; cursor: pointer; transition: all .15s ease; }
.lc-tutor-quick-chip:hover:not(:disabled) { border-color: var(--dsw-alias-border-selected); color: var(--dsw-alias-label-primary); }
.lc-tutor-quick-chip:disabled { opacity: .5; cursor: default; }
.lc-tutor-input-row { display: flex; align-items: flex-end; gap: 8px; }
.lc-tutor-input-row textarea { flex: 1; min-height: 48px; max-height: 140px; resize: vertical; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.55; outline: 0; }
.lc-tutor-input-row textarea:focus { border-color: var(--dsw-alias-border-selected); }
.lc-tutor-input-row textarea:disabled { opacity: .65; }
.lc-tutor-compose-hint { margin-top: 5px; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-tutor-cta { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px 12px; border-top: 1px solid var(--dsw-alias-border-l1); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, transparent); flex-wrap: wrap; }
.lc-tutor-cta > div { display: flex; flex-direction: column; min-width: 0; }
.lc-tutor-cta strong { font-size: 11px; }
.lc-tutor-cta span { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; margin-top: 2px; line-height: 1.5; }
.lc-tutor-quiz { position: sticky; top: 82px; max-height: calc(100vh - 100px); overflow-y: auto; padding: 12px; border: 1px solid var(--dsw-alias-border-selected); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 16px 44px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent); animation: lc-quiz-in .24s ease both; }
@keyframes lc-quiz-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
.lc-tutor-quiz-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 2px 4px 10px; }
.lc-tutor-quiz-head > div { display: flex; flex-direction: column; min-width: 0; }
.lc-tutor-quiz-head strong { font-size: 13px; margin-top: 1px; }
.lc-tutor-quiz-head small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; margin-top: 2px; line-height: 1.5; }
.lc-tutor-quiz .lc-quiz-card { border: 0; box-shadow: none; background: transparent; padding: 0; }
.lc-tutor-quiz .lc-question-list { max-height: none; }
.lc-lesson-top-actions .lc-btn { flex: 0 0 auto; }
@media (max-width: 1120px) {
  .lc-tutor-layout.is-quiz-open { grid-template-columns: 1fr; }
  .lc-tutor-quiz { position: static; max-height: none; }
  .lc-tutor-chat-scroll { max-height: 620px; }
}
@media (max-width: 720px) {
  .lc-tutor-chat-scroll { max-height: none; min-height: 300px; padding: 12px 10px 6px; }
  .lc-tutor-pane-head { padding: 10px 11px; }
  .lc-tutor-pane-actions { width: 100%; }
  .lc-tutor-message.is-learner { padding-left: 16px; }
  .lc-tutor-message.is-learner .lc-tutor-message-body { max-width: 92%; }
  .lc-tutor-compose { padding: 8px 10px 6px; }
  .lc-tutor-cta { padding: 9px 11px 11px; }
  .lc-tutor-quiz { padding: 8px; }
  .lc-trace-grid { grid-template-columns: 1fr; }
  .lc-compare-grid { grid-template-columns: 1fr; }
}

/* Scene blocks */
.lc-tutor-scene-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.lc-tutor-scene-head > div { min-width: 0; }
.lc-tutor-scene-head h2 { margin: 3px 0 4px; font-size: 21px; letter-spacing: -.02em; line-height: 1.25; }
.lc-tutor-scene-head p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.65; }
.lc-tutor-blocks { display: flex; flex-direction: column; gap: 10px; }
.lc-scene-text { font-size: 11.8px; line-height: 1.75; color: var(--dsw-alias-label-primary); }
.lc-scene-text p { margin: 0 0 7px; }
.lc-scene-text p:last-child { margin-bottom: 0; }
.lc-scene-text ul, .lc-scene-text ol { margin: 4px 0 7px; padding-left: 19px; }
.lc-scene-text strong { font-weight: 650; }
.lc-scene-text code { padding: 1px 4px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); font-size: 10.5px; }
.lc-scene-callout { padding: 9px 11px; border-radius: 10px; border-left: 3px solid var(--dsw-alias-state-business-primary); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent); }
.lc-scene-callout.is-tip { border-left-color: var(--dsw-alias-state-success-primary, #22a06b); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 6%, transparent); }
.lc-scene-callout.is-warn { border-left-color: #d98a1f; background: color-mix(in srgb, #d98a1f 7%, transparent); }
.lc-scene-callout strong { display: block; font-size: 10px; margin-bottom: 3px; }
.lc-scene-callout p { margin: 0; font-size: 10.8px; line-height: 1.65; color: var(--dsw-alias-label-secondary); white-space: pre-wrap; }
.lc-tutor-code { margin: 0; border-radius: 12px; overflow: hidden; background: #1e1e1e; border: 1px solid #2d2d2d; }
.lc-tutor-code figcaption { padding: 6px 11px; background: #252526; color: #bdbdbd; font-size: 9px; border-bottom: 1px solid #2d2d2d; }
.lc-tutor-code pre { margin: 0; padding: 10px 12px; overflow-x: auto; color: #d4d4d4; font-size: 10.5px; line-height: 1.65; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
.lc-tutor-code-line { display: inline; }
.lc-lab { border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; padding: 11px 12px; background: linear-gradient(160deg, color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-bg-base)), var(--dsw-alias-bg-base) 65%); }
.lc-lab-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
.lc-lab-head > div { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.lc-lab-head strong { font-size: 12px; }
.lc-lab-head p { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 9.8px; line-height: 1.55; flex-basis: 100%; }
.lc-lab-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-state-business-primary); font-size: 8.5px; letter-spacing: .05em; font-weight: 650; }
.lc-lab-formula { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 6px 9px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); font-size: 10.5px; }
.lc-lab-formula code { font-family: ui-monospace, Consolas, monospace; color: var(--dsw-alias-state-business-primary); }
.lc-lab-formula strong { font-variant-numeric: tabular-nums; }
.lc-lab-graph { display: block; width: 100%; height: 200px; margin: 8px 0 2px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 82%, transparent); }
.lc-lab-grid { stroke: var(--dsw-alias-border-l1); stroke-width: 1; }
.lc-lab-axis { stroke: var(--dsw-alias-border-l2); stroke-width: 1.3; }
.lc-lab-curve { fill: none; stroke: #5b8cff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.lc-lab-drop { stroke: #8a6bff; stroke-width: 1; stroke-dasharray: 3 3; }
.lc-lab-point { fill: #fff; stroke: #5b8cff; stroke-width: 2.6; }
.lc-lab-tick { fill: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-lab-controls { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.lc-lab-controls label { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 180px; font-size: 10px; color: var(--dsw-alias-label-secondary); }
.lc-lab-controls input[type="range"] { flex: 1; accent-color: var(--dsw-alias-state-business-primary); cursor: grab; }
.lc-lab-controls input[type="range"]:active { cursor: grabbing; }
.lc-lab-pills { display: flex; gap: 4px; }
.lc-lab-pill { padding: 3px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 99px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; cursor: pointer; }
.lc-lab-pill.is-active { border-color: var(--dsw-alias-border-selected); color: var(--dsw-alias-state-business-primary); }
.lc-lab-ask { display: inline-flex; align-items: center; gap: 5px; margin-top: 8px; padding: 4px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-link); font-size: 9.5px; cursor: pointer; }
.lc-lab-ask:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-lab-broken { padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-trace-grid { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr); gap: 9px; align-items: start; }
.lc-trace-code { border-radius: 10px; background: #1e1e1e; border: 1px solid #2d2d2d; overflow: hidden; }
.lc-trace-code pre { margin: 0; padding: 8px 0; overflow-x: auto; color: #d4d4d4; font-size: 10px; line-height: 1.7; font-family: ui-monospace, Consolas, monospace; }
.lc-trace-ln { display: inline-block; width: 26px; padding-right: 8px; text-align: right; color: #6b6b6b; user-select: none; }
.lc-trace-code .lc-tutor-code-line { display: block; padding: 0 8px 0 0; border-left: 2px solid transparent; }
.lc-trace-code .lc-tutor-code-line.is-current { background: rgba(91, 140, 255, .16); border-left-color: #5b8cff; }
.lc-trace-side { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.lc-trace-vars { display: flex; flex-wrap: wrap; gap: 5px; min-height: 34px; align-content: flex-start; }
.lc-trace-var { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 8px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); animation: lc-pop .18s ease both; }
@keyframes lc-pop { from { opacity: .4; transform: translateY(2px); } to { opacity: 1; transform: none; } }
.lc-trace-var span { font-family: ui-monospace, Consolas, monospace; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-trace-var strong { font-family: ui-monospace, Consolas, monospace; color: var(--dsw-alias-state-business-primary); font-size: 11px; }
.lc-trace-empty { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; padding: 8px 0; }
.lc-trace-note { display: flex; align-items: flex-start; gap: 5px; margin: 0; padding: 7px 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 9.8px; line-height: 1.55; }
.lc-trace-controls { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: auto; }
.lc-trace-count { color: var(--dsw-alias-label-tertiary); font-size: 9px; font-variant-numeric: tabular-nums; }
.lc-trace-range { width: 100%; accent-color: var(--dsw-alias-state-business-primary); }
.lc-lab-dialogue .lc-lab-toggle, .lc-lab-toggle { padding: 3px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 99px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 8.5px; cursor: pointer; }
.lc-dialogue-list { display: flex; flex-direction: column; gap: 7px; }
.lc-dialogue-row { display: flex; align-items: flex-start; gap: 8px; }
.lc-dialogue-avatar { flex: 0 0 24px; width: 24px; height: 24px; display: inline-grid; place-items: center; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-state-business-primary); font-size: 8.5px; font-weight: 700; }
.lc-dialogue-row > div { display: flex; flex-direction: column; gap: 2px; padding: 6px 9px; border-radius: 4px 10px 10px 10px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); min-width: 0; }
.lc-dialogue-row strong { font-size: 11px; line-height: 1.55; font-weight: 550; }
.lc-dialogue-row small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 1.5; }
.lc-compare-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 7px; }
.lc-compare-card { padding: 8px 9px; border-radius: 9px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); }
.lc-compare-card span { display: block; color: var(--dsw-alias-state-business-primary); font-size: 9px; font-weight: 650; margin-bottom: 3px; }
.lc-compare-card p { margin: 0; font-size: 10.2px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.lc-lab-steps ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }
.lc-lab-steps li { display: flex; align-items: flex-start; gap: 8px; font-size: 10.5px; line-height: 1.6; }
.lc-lab-steps li span { flex: 0 0 20px; width: 20px; height: 20px; display: inline-grid; place-items: center; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-state-business-primary); font-size: 8.5px; font-weight: 700; }
.lc-lab-steps li p { margin: 1px 0 0; }
.lc-check-options { display: flex; flex-direction: column; gap: 5px; }
.lc-check-option { display: flex; align-items: center; gap: 7px; padding: 7px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 10.5px; text-align: left; cursor: pointer; transition: all .14s ease; }
.lc-check-option:hover { border-color: var(--dsw-alias-border-selected); }
.lc-check-option > span { flex: 0 0 20px; width: 20px; height: 20px; display: inline-grid; place-items: center; border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; font-weight: 700; }
.lc-check-option em { font-style: normal; }
.lc-check-option.is-correct { border-color: var(--dsw-alias-state-success-primary, #22a06b); background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 7%, transparent); }
.lc-check-option.is-wrong { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 5%, transparent); }
.lc-check-option.is-answer:not(.is-correct) { border-color: var(--dsw-alias-state-success-primary, #22a06b); border-style: dashed; }
.lc-check-result { margin-top: 7px; padding: 8px 9px; border-radius: 9px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); }
.lc-check-result.is-correct { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 40%, transparent); }
.lc-check-result.is-wrong { border-color: var(--dsw-alias-border-l2); }
.lc-check-result strong { font-size: 10px; }
.lc-check-result p { margin: 3px 0 5px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.6; }
.lc-check-result .lc-text-link { border: 0; background: none; padding: 0; font-size: 9.5px; color: var(--dsw-alias-link); cursor: pointer; }
.lc-tutor-sources { display: flex; flex-direction: column; gap: 5px; padding: 9px 10px; border-radius: 10px; border: 1px dashed var(--dsw-alias-border-l2); }
.lc-tutor-sources-label { display: inline-flex; align-items: center; gap: 5px; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; letter-spacing: .05em; margin-bottom: 1px; }
.lc-tutor-sources a { display: flex; flex-direction: column; padding: 5px 7px; border-radius: 7px; text-decoration: none; color: inherit; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); }
.lc-tutor-sources a:hover { border-color: var(--dsw-alias-border-selected); }
.lc-tutor-sources a strong { font-size: 9.8px; color: var(--dsw-alias-label-primary); }
.lc-tutor-sources a small { font-size: 9px; color: var(--dsw-alias-label-tertiary); line-height: 1.5; margin-top: 2px; }
.lc-tutor-source-host { font-size: 8px; color: var(--dsw-alias-link); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lc-tutor-takeaways { margin-top: 10px; padding: 9px 11px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 6%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary, #22a06b) 22%, transparent); }
.lc-tutor-takeaways > span { display: inline-flex; align-items: center; gap: 5px; font-size: 9.5px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.lc-tutor-takeaways ul { margin: 5px 0 0; padding-left: 17px; }
.lc-tutor-takeaways li { font-size: 10.2px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.lc-tutor-next { display: flex; align-items: flex-start; gap: 6px; margin-top: 9px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.6; }
.lc-tutor-scene-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l1); color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-tutor-scene-foot .lc-text-link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--dsw-alias-link); font-size: 9.5px; cursor: pointer; }
@keyframes lc-tutor-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.lc-tutor-message { animation: lc-tutor-rise .22s ease both; }
.lc-scene-why { margin: 0 0 12px; padding: 11px 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 38%, var(--dsw-alias-border-l2)); border-radius: 12px; background: linear-gradient(160deg, color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, var(--dsw-alias-bg-base)), var(--dsw-alias-bg-base)); }
.lc-scene-why-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; color: var(--dsw-alias-state-business-primary); font-size: 10px; }
.lc-scene-why-row { display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 8px; padding: 5px 0; border-top: 1px dashed var(--dsw-alias-border-l1); }
.lc-scene-why-row:first-of-type { border-top: 0; }
.lc-scene-why-row span { color: var(--dsw-alias-label-tertiary); font-size: 9px; padding-top: 2px; }
.lc-scene-why-row p { margin: 0; font-size: 10.8px; line-height: 1.7; color: var(--dsw-alias-label-primary); }
.lc-tutor-raw { margin-top: 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; padding: 8px 10px; }
.lc-tutor-raw summary { cursor: pointer; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-tutor-raw .lc-reader { margin-top: 8px; }
.lc-scene-error { border: 1px solid color-mix(in srgb, #e5484d 55%, var(--dsw-alias-border-l2)); border-left: 4px solid #e5484d; border-radius: 10px; background: color-mix(in srgb, #e5484d 9%, var(--dsw-alias-bg-base)); overflow: hidden; }
.lc-scene-error-head { display: flex; align-items: center; gap: 6px; padding: 6px 10px; border-bottom: 1px solid color-mix(in srgb, #e5484d 28%, transparent); color: #e5484d; font-size: 9.5px; font-weight: 650; letter-spacing: .02em; }
.lc-scene-error-dot { width: 7px; height: 7px; border-radius: 50%; background: #e5484d; box-shadow: 0 0 0 3px color-mix(in srgb, #e5484d 18%, transparent); }
.lc-scene-error-head code { margin-left: auto; font-family: ui-monospace, Consolas, monospace; font-size: 8px; font-weight: 500; color: color-mix(in srgb, #e5484d 75%, var(--dsw-alias-label-tertiary)); }
.lc-scene-error pre { margin: 0; padding: 9px 11px; overflow-x: auto; color: #e5484d; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 10.5px; line-height: 1.65; font-weight: 600; white-space: pre-wrap; }
.lc-scene-error p { margin: 0; padding: 7px 11px 9px; border-top: 1px dashed color-mix(in srgb, #e5484d 25%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10.2px; line-height: 1.65; }
.lc-scene-error p strong { color: var(--dsw-alias-label-primary); }
`
