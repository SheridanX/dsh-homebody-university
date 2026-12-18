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
`
