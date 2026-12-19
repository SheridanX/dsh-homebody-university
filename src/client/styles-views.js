export const VIEWS_CSS = String.raw`/* Catalog */
.lc-catalog-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.lc-search-inline { display: flex; align-items: center; gap: 8px; width: 290px; height: 34px; padding: 0 10px; border: var(--lc-border); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); }
.lc-search-inline input { flex: 1; min-width: 0; border: 0; background: none; outline: 0; font-size: 12px; }
.lc-search-inline button { display: grid; place-items: center; border: 0; background: none; color: var(--dsw-alias-label-tertiary); }
.lc-filter-row { display: flex; gap: 5px; flex-wrap: wrap; }
.lc-filter-chip { height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: none; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.lc-filter-chip:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-filter-chip.is-active { border-color: var(--lc-accent, var(--dsw-alias-border-selected)); background: var(--lc-soft, var(--dsw-alias-bg-module-platform)); color: var(--lc-accent, var(--dsw-alias-label-primary)); }
.lc-course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(410px, 1fr)); gap: 14px; align-items: start; }
.lc-course-card { position: relative; padding: 18px; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.lc-course-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--lc-accent); opacity: .7; }
.lc-course-card.is-open { grid-column: 1 / -1; }
.lc-course-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
.lc-course-identity { display: flex; gap: 11px; min-width: 0; }
.lc-course-icon { display: grid; place-items: center; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 13px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-course-meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.lc-course-card h2 { margin: 4px 0 4px; font-size: 18px; letter-spacing: -.02em; }
.lc-course-card p { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.55; }
.lc-course-stats { display: flex; gap: 16px; margin: 13px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-course-stats strong { color: var(--dsw-alias-label-primary); font-size: 12px; }
.lc-course-next { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-course-next small { display: block; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-course-next strong { display: block; margin: 1px 0; font-size: 12.5px; }
.lc-course-next span { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-course-actions { display: flex; gap: 5px; flex: 0 0 auto; }
.lc-course-path { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-module { display: grid; grid-template-columns: 150px 1fr; gap: 14px; padding: 11px 0; border-bottom: 1px dashed var(--dsw-alias-border-l2); }
.lc-module:last-of-type { border-bottom: 0; }
.lc-module-head { display: flex; gap: 8px; align-items: flex-start; }
.lc-module-index { display: grid; place-items: center; width: 26px; height: 26px; flex: 0 0 26px; border-radius: 8px; background: var(--lc-soft); color: var(--lc-accent); font-size: 9px; font-weight: 700; }
.lc-module-head strong { display: block; font-size: 12px; }
.lc-module-head small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-module-lessons { display: flex; flex-direction: column; gap: 3px; }
.lc-module-lesson { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 8px; border: 1px solid transparent; border-radius: 8px; background: none; text-align: left; }
.lc-module-lesson:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.lc-module-lesson.is-completed { opacity: .7; }
.lc-lesson-state { display: grid; place-items: center; width: 22px; height: 22px; flex: 0 0 22px; border-radius: 50%; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); }
.lc-module-lesson.is-completed .lc-lesson-state { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-module-lesson.is-needs_review .lc-lesson-state { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-state-warn-primary); }
.lc-lesson-copy { flex: 1; min-width: 0; }
.lc-lesson-copy strong { display: block; font-size: 11.5px; font-weight: 550; }
.lc-lesson-copy small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-lesson-status { flex: 0 0 auto; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-course-sources { margin-top: 12px; padding: 10px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
.lc-source-line { display: flex; align-items: center; gap: 5px; margin-top: 5px; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-source-line a { color: var(--dsw-alias-link, var(--dsw-alias-state-business-primary)); text-decoration: none; }
.lc-source-line a:hover { text-decoration: underline; }

/* Calendar */
.lc-calendar-head-actions { display: flex; align-items: center; gap: 10px; padding-top: 10px; }
.lc-month-switch { display: flex; align-items: center; gap: 2px; height: 34px; padding: 2px; border: var(--lc-border); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }
.lc-month-label { min-width: 112px; border: 0; background: none; font-size: 12px; font-weight: 600; }
.lc-calendar-layout { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(310px, .72fr); gap: 14px; align-items: start; }
.lc-calendar-card { padding: 12px; }
.lc-calendar-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); margin-bottom: 5px; }
.lc-calendar-weekdays span { padding: 5px 0; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
.lc-calendar-day { position: relative; display: flex; flex-direction: column; align-items: stretch; gap: 3px; min-height: 82px; padding: 5px 5px 4px; border: 1px solid transparent; border-radius: 9px; background: var(--dsw-alias-bg-base); text-align: left; }
.lc-calendar-day:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-calendar-day.is-outside { opacity: .36; }
.lc-calendar-day.is-today .lc-day-number { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-calendar-day.is-selected { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, transparent); }
.lc-day-number { display: grid; place-items: center; width: 21px; height: 21px; border-radius: 50%; font-size: 10px; color: var(--dsw-alias-label-secondary); }
.lc-day-lessons { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.lc-day-chip { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 2px 5px; border-radius: 4px; background: var(--lc-soft); color: var(--lc-accent); font-size: 9px; line-height: 1.4; }
.lc-day-chip.is-completed { opacity: .75; text-decoration: line-through; }
.lc-day-more { padding-left: 3px; color: var(--dsw-alias-label-tertiary); font-size: 8px; }
.lc-day-dot { position: absolute; top: 8px; right: 7px; width: 4px; height: 4px; border-radius: 50%; }
.lc-day-dot.is-done { background: var(--dsw-alias-state-success-primary); }
.lc-day-dot.is-pending { background: var(--dsw-alias-state-business-primary); }
.lc-day-dot.is-review { background: var(--dsw-alias-state-warn-primary); }
.lc-day-chip.is-needs_review, .lc-day-chip.is-remedial { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary)); }
.lc-day-chip.is-locked { opacity: .65; }
.lc-calendar-legend { display: flex; gap: 14px; margin-top: 8px; padding: 8px 4px 0; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-calendar-legend span { display: flex; align-items: center; gap: 4px; }
.lc-legend-dot { width: 5px; height: 5px; border-radius: 50%; }
.lc-legend-dot.pending { background: var(--dsw-alias-state-business-primary); }
.lc-legend-dot.done { background: var(--dsw-alias-state-success-primary); }
.lc-legend-dot.review { background: var(--dsw-alias-state-warn-primary); }
.lc-day-panel { position: sticky; top: 14px; }
.lc-day-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.lc-day-panel-head h2 { margin: 3px 0 0; font-size: 19px; letter-spacing: -.02em; }
.lc-day-list { display: flex; flex-direction: column; gap: 6px; }
.lc-day-task { display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); text-align: left; }
.lc-day-task:hover { border-color: var(--lc-border); background: var(--dsw-alias-interactive-bg-hover); }
.lc-day-task-icon { display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px; border-radius: 9px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-day-task-copy { flex: 1; min-width: 0; }
.lc-day-task-copy strong { display: block; font-size: 11.5px; }
.lc-day-task-copy small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-status-text { flex: 0 0 auto; font-size: 9px; color: var(--dsw-alias-state-business-primary); }
.lc-status-text.is-completed { color: var(--dsw-alias-state-success-primary); }
.lc-status-text.is-needs_review { color: var(--dsw-alias-state-warn-primary); }
.lc-status-text.is-locked { color: var(--dsw-alias-label-tertiary); }
.lc-month-summary { display: flex; align-items: center; gap: 10px; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-month-summary-ring { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: conic-gradient(var(--dsw-alias-state-business-primary) var(--lc-value), var(--dsw-alias-bg-module-platform) 0); }
.lc-month-summary-ring::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: var(--dsw-alias-bg-layer-1); }
.lc-month-summary-ring strong { position: relative; font-size: 10px; }
.lc-month-summary strong { font-size: 11.5px; }
.lc-month-summary p { margin: 1px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; }

/* Profile */
.lc-profile-hero { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 22px; border: var(--lc-border); border-radius: var(--lc-radius); background: radial-gradient(110% 140% at 100% 0%, color-mix(in srgb, var(--dsw-static-violet-400) 10%, transparent), transparent 55%), var(--dsw-alias-bg-layer-1); }
.lc-profile-id { display: flex; align-items: center; gap: 16px; min-width: 0; }
.lc-profile-name { display: flex; align-items: center; gap: 8px; }
.lc-profile-name h2 { margin: 0; font-size: 23px; letter-spacing: -.03em; }
.lc-profile-id p { max-width: 520px; margin: 3px 0 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.lc-profile-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.lc-level-tag { display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px; border-radius: 999px; background: var(--lc-soft); color: var(--lc-accent); font-size: 9.5px; }
.lc-profile-metrics { display: flex; gap: 22px; flex: 0 0 auto; }
.lc-profile-metrics div { display: flex; flex-direction: column; gap: 1px; }
.lc-profile-metrics strong { font-size: 24px; letter-spacing: -.04em; }
.lc-profile-metrics span { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-profile-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 14px; margin-top: 14px; }
.lc-profile-grid.lower { grid-template-columns: 1fr 1fr; }
.lc-radar-wrap { display: flex; align-items: center; gap: 8px; }
.lc-radar { width: 100%; max-width: 280px; height: auto; }
.lc-radar-grid { fill: none; stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
.lc-radar-axis { stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
.lc-radar-area { fill: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent); stroke: var(--dsw-alias-state-business-primary); stroke-width: 1.7; }
.lc-radar-dot { fill: var(--dsw-alias-bg-layer-1); stroke: var(--dsw-alias-state-business-primary); stroke-width: 2; }
.lc-radar-label { fill: var(--dsw-alias-label-tertiary); font-size: 8px; }
.lc-radar-legend { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 80px; }
.lc-radar-legend div { display: flex; justify-content: space-between; gap: 6px; padding-bottom: 4px; border-bottom: 1px dashed var(--dsw-alias-border-l2); }
.lc-radar-legend span { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-radar-legend strong { font-size: 10.5px; }
.lc-memory-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.lc-memory-stats div { padding: 8px 10px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
.lc-memory-stats strong { display: block; font-size: 18px; }
.lc-memory-stats span { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-memory-note { display: flex; align-items: flex-start; gap: 5px; margin: 9px 0 12px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-profile-goal { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lc-profile-goal .lc-field { margin-bottom: 0; }
.lc-subject-progress-list { display: flex; flex-direction: column; gap: 8px; }
.lc-subject-progress-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 4px; border: 0; border-radius: 9px; background: none; text-align: left; }
.lc-subject-progress-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-subject-progress-icon { display: grid; place-items: center; width: 36px; height: 36px; flex: 0 0 36px; border-radius: 10px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-subject-progress-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.lc-subject-progress-copy strong { font-size: 11.5px; }
.lc-subject-progress-copy small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-subject-progress-value { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-weak-list.profile { gap: 12px; }
.lc-attempts-card { margin-top: 14px; }
.lc-attempt-table { display: flex; flex-direction: column; }
.lc-attempt-head, .lc-attempt-row { display: grid; grid-template-columns: minmax(160px, 1.6fr) 80px 54px 70px 70px 20px; align-items: center; gap: 8px; }
.lc-attempt-head { padding: 6px 8px; color: var(--dsw-alias-label-tertiary); font-size: 9px; text-transform: uppercase; letter-spacing: .08em; }
.lc-attempt-row { padding: 8px; border: 0; border-top: 1px solid var(--dsw-alias-border-l2); background: none; text-align: left; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.lc-attempt-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-attempt-title strong { display: block; font-size: 11.5px; color: var(--dsw-alias-label-primary); }
.lc-attempt-title small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-attempt-score { font-size: 15px; font-weight: 650; color: var(--dsw-alias-label-primary); }

/* Books */
.lc-upload-zone { display: flex; align-items: center; gap: 16px; padding: 22px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: var(--lc-radius); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, transparent); }
.lc-upload-zone.is-dragging { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); }
.lc-upload-icon { display: grid; place-items: center; width: 52px; height: 52px; flex: 0 0 52px; border-radius: 15px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-upload-copy { flex: 1; }
.lc-upload-copy strong { font-size: 13px; }
.lc-upload-copy p { margin: 2px 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.lc-upload-copy small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-library-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin: 20px 0 10px; }
.lc-book-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.lc-book-card { display: flex; flex-direction: column; border: var(--lc-border); border-radius: var(--lc-radius); background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.lc-book-cover { position: relative; display: flex; align-items: flex-end; height: 132px; padding: 14px; overflow: hidden; background: linear-gradient(135deg, color-mix(in srgb, var(--dsw-static-blue-500) 26%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-static-violet-400) 24%, var(--dsw-alias-bg-layer-1))); }
.lc-book-spine { position: absolute; left: 0; top: 0; bottom: 0; width: 9px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent); }
.lc-book-cover-text { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 2px; }
.lc-book-cover-text small { color: color-mix(in srgb, var(--dsw-alias-label-primary) 60%, transparent); font-size: 8px; letter-spacing: .14em; }
.lc-book-cover-text strong { max-width: 220px; color: var(--dsw-alias-label-primary); font-size: 18px; line-height: 1.2; letter-spacing: -.02em; }
.lc-book-cover-text span { color: color-mix(in srgb, var(--dsw-alias-label-primary) 54%, transparent); font-size: 9px; }
.lc-book-watermark { position: absolute; right: 12px; bottom: 10px; color: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); }
.lc-book-body { display: flex; flex: 1; flex-direction: column; padding: 13px 14px; }
.lc-book-meta { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-book-body h3 { margin: 7px 0 4px; font-size: 14px; }
.lc-book-body > p { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0 0 12px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.55; }
.lc-book-actions { display: flex; gap: 5px; align-items: center; margin-top: auto; flex-wrap: wrap; }
.lc-book-actions .lc-btn:last-child { margin-left: auto; }
.lc-book-chapters { display: flex; flex-direction: column; gap: 2px; margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l2); max-height: 190px; overflow-y: auto; }
.lc-book-chapter { display: flex; align-items: center; gap: 6px; padding: 4px 0; font-size: 10px; }
.lc-book-chapter span { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-book-chapter strong { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.lc-book-chapter small { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }

/* Settings */
.lc-settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
.lc-storage-banner { display: flex; align-items: flex-start; gap: 10px; padding: 11px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); }
.lc-storage-icon { display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-storage-icon.is-local { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); color: var(--dsw-alias-state-warn-primary); }
.lc-storage-banner > div:nth-child(2) { flex: 1; }
.lc-storage-banner strong { font-size: 11.5px; }
.lc-storage-banner p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.55; }
.lc-data-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 12px 0; }
.lc-data-stats div { padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-base); text-align: center; }
.lc-data-stats strong { display: block; font-size: 15px; }
.lc-data-stats span { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-settings-actions { display: flex; gap: 7px; flex-wrap: wrap; }
.lc-settings-hint { margin: 10px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-weekday-picker { display: flex; gap: 4px; flex-wrap: wrap; }
.lc-weekday { min-width: 42px; height: 32px; padding: 0 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: none; color: var(--dsw-alias-label-secondary); font-size: 10.5px; white-space: nowrap; }
.lc-weekday.is-active { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-settings-note { display: flex; align-items: flex-start; gap: 5px; margin-top: 12px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 1.5; }
.lc-capability-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-capability-row:last-of-type { border-bottom: 0; }
.lc-capability-row strong { font-size: 11.5px; }
.lc-capability-row p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.55; }
.lc-danger-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 0; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-danger-row strong { font-size: 11.5px; }
.lc-danger-row p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }

/* Wizard */
.lc-wizard-modal .lc-modal-body { padding-top: 0; }
.lc-wizard-steps { display: flex; align-items: center; gap: 6px; padding: 12px 0 18px; position: sticky; top: 0; z-index: 3; background: var(--dsw-alias-bg-layer-1); }
.lc-wizard-step { display: flex; align-items: center; gap: 6px; flex: 1; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-wizard-step + .lc-wizard-step::before { content: ''; flex: 0 0 12px; height: 1px; background: var(--dsw-alias-border-l2); margin-right: 2px; }
.lc-wizard-step > span { display: grid; place-items: center; width: 21px; height: 21px; flex: 0 0 21px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 50%; font-size: 9px; }
.lc-wizard-step.is-active { color: var(--dsw-alias-label-primary); }
.lc-wizard-step.is-active > span { border-color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-base); }
.lc-wizard-step.is-done { color: var(--dsw-alias-label-secondary); }
.lc-wizard-step.is-done > span { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-state-success-primary); }
.lc-wizard-heading { margin-bottom: 16px; }
.lc-wizard-heading h2 { margin: 4px 0 4px; font-size: 25px; letter-spacing: -.035em; }
.lc-wizard-heading p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.lc-subject-picker { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-bottom: 16px; }
.lc-subject-option { display: flex; align-items: center; gap: 9px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-base); text-align: left; }
.lc-subject-option:hover { border-color: var(--lc-border); background: var(--dsw-alias-interactive-bg-hover); }
.lc-subject-option.is-active { border-color: var(--lc-border); background: var(--lc-soft); }
.lc-subject-option-icon { display: grid; place-items: center; width: 38px; height: 38px; flex: 0 0 38px; border-radius: 10px; background: var(--lc-soft); color: var(--lc-accent); }
.lc-subject-option > span:nth-child(2) { flex: 1; min-width: 0; }
.lc-subject-option strong { display: block; font-size: 12px; }
.lc-subject-option small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-subject-option > .lc-icon { color: var(--lc-accent); }
.lc-placement-progress { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lc-placement-progress .lc-progress { flex: 1; }
.lc-placement-list { display: flex; flex-direction: column; gap: 14px; max-height: 430px; overflow-y: auto; padding-right: 6px; }
.lc-placement-question { padding: 12px; border: var(--lc-border); border-radius: 11px; background: var(--dsw-alias-bg-base); }
.lc-placement-title { display: flex; gap: 8px; margin-bottom: 9px; }
.lc-placement-title > span { display: grid; place-items: center; width: 23px; height: 23px; flex: 0 0 23px; border-radius: 50%; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-placement-title p { margin: 1px 0 0; font-size: 12.5px; font-weight: 550; }
.lc-level-picker { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
.lc-level-option { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 14px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-base); text-align: left; }
.lc-level-option:hover { border-color: var(--dsw-alias-border-selected); }
.lc-level-option.is-active { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); }
.lc-level-option > span { color: var(--dsw-alias-state-business-primary); font-size: 10px; font-weight: 700; }
.lc-level-option strong { font-size: 12px; }
.lc-level-option small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-book-selected { display: flex; align-items: center; gap: 8px; padding: 10px; border: var(--lc-border); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.lc-book-selected .lc-icon { color: var(--dsw-alias-state-business-primary); }
.lc-book-selected strong { display: block; font-size: 11.5px; }
.lc-book-selected small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-outline-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 12px; }
.lc-outline-summary div { padding: 9px; border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
.lc-outline-summary span { display: block; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-outline-summary strong { display: block; margin-top: 2px; font-size: 11.5px; }
.lc-outline-loading { display: flex; align-items: center; gap: 7px; padding: 9px 10px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-outline-loading > .lc-btn { margin-left: auto; }
.lc-spinner { width: 13px; height: 13px; border: 2px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent); border-top-color: var(--dsw-alias-state-business-primary); border-radius: 50%; animation: lc-spin .8s linear infinite; }
.lc-outline-modules, .lc-book-outline { display: flex; flex-direction: column; gap: 5px; margin: 12px 0; }
.lc-outline-module { display: flex; align-items: center; gap: 9px; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-base); }
.lc-outline-module > span { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px; border-radius: 7px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-outline-module strong { display: block; font-size: 11.5px; }
.lc-outline-module small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-outline-sources { margin-top: 12px; }
.lc-outline-source { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 8px; text-decoration: none; color: inherit; }
.lc-outline-source:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-source-number { display: grid; place-items: center; width: 20px; height: 20px; flex: 0 0 20px; border-radius: 50%; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8px; }
.lc-outline-source > span:nth-child(2) { flex: 1; min-width: 0; }
.lc-outline-source strong { display: block; font-size: 11px; }
.lc-outline-source small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-resource-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.lc-resource-chips a { display: inline-flex; align-items: center; gap: 3px; padding: 4px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-state-business-primary); font-size: 9px; text-decoration: none; }
.lc-custom-source { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-custom-source strong { display: block; font-size: 11px; }
.lc-custom-source span { display: block; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-inline-input { display: flex; align-items: center; gap: 5px; width: 330px; flex: 0 0 330px; }
.lc-schedule-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.lc-schedule-preview { padding: 12px; border-radius: 12px; background: var(--dsw-alias-bg-module-platform); }
.lc-schedule-slot { display: flex; align-items: center; gap: 7px; padding: 5px 0; border-bottom: 1px dashed var(--dsw-alias-border-l2); }
.lc-schedule-slot:last-of-type { border-bottom: 0; }
.lc-schedule-slot > span { color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-schedule-slot strong { font-size: 10.5px; }
.lc-schedule-slot small { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-schedule-note { display: flex; align-items: flex-start; gap: 5px; margin-top: 8px; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-wizard-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; }
.lc-wizard-footer-note { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-wizard-footer-actions { display: flex; gap: 5px; }
/* Tracks, comprehensive placement, detailed outline, difficulty coach */
.lc-track-picker { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
.lc-track-picker.is-multi { grid-template-columns: 1fr 1fr; }
.lc-track-option { display: flex; align-items: center; gap: 9px; padding: 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-base); text-align: left; }
.lc-track-option:hover { border-color: var(--dsw-alias-border-selected); }
.lc-track-option.is-active { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent); }
.lc-track-check { display: grid; place-items: center; width: 22px; height: 22px; flex: 0 0 22px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 7px; color: var(--dsw-alias-bg-base); }
.lc-track-option.is-active .lc-track-check { background: var(--dsw-alias-state-business-primary); border-color: var(--dsw-alias-state-business-primary); }
.lc-track-option > span:nth-child(2) { flex: 1; min-width: 0; }
.lc-track-option strong { display: block; font-size: 12px; }
.lc-track-option small { display: block; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-track-tags { display: flex; gap: 3px; flex-wrap: wrap; justify-content: flex-end; }
.lc-track-tags em { padding: 2px 5px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8px; font-style: normal; }
.lc-wizard-note { display: flex; align-items: flex-start; gap: 5px; padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 1.5; }
.lc-placement-meta { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.lc-placement-meta em { padding: 2px 5px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8px; font-style: normal; }
.lc-placement-meta span { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-placement-note { padding: 9px 10px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent); color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-placement-audio { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-placement-audio .lc-audio-play { width: 30px; height: 30px; flex-basis: 30px; }
.lc-placement-passage { margin-bottom: 8px; padding: 10px; border-left: 2px solid var(--dsw-alias-state-business-primary); border-radius: 0 8px 8px 0; background: var(--dsw-alias-bg-module-platform); }
.lc-placement-passage span { color: var(--dsw-alias-label-tertiary); font-size: 8px; text-transform: uppercase; letter-spacing: .08em; }
.lc-placement-passage p { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.7; }
.lc-placement-writing textarea { width: 100%; min-height: 90px; padding: 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); outline: 0; font-size: 11.5px; line-height: 1.6; resize: vertical; }
.lc-placement-writing textarea:focus { border-color: var(--dsw-alias-border-selected); }
.lc-field-hint { display: flex; justify-content: space-between; margin-top: 4px; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-placement-speaking p { margin: 7px 0; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-speak-test { display: flex; align-items: center; gap: 8px; margin: 8px 0; }
.lc-speak-test > span { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-speak-btn { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-state-business-primary); font-size: 10px; }
.lc-speak-btn:hover { border-color: var(--dsw-alias-border-selected); }
.lc-speak-btn.is-listening { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.lc-speak-transcript { padding: 7px 8px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); }
.lc-speak-transcript strong { color: var(--dsw-alias-state-business-primary); font-size: 10px; }
.lc-speak-transcript p { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-rating-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
.lc-rating { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 7px 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-tertiary); }
.lc-rating.is-active { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-rating strong { font-size: 13px; }
.lc-rating span { font-size: 7.5px; text-align: center; line-height: 1.2; }
.lc-placement-sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 7px; margin-bottom: 12px; padding: 10px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); }
.lc-placement-section { display: grid; grid-template-columns: 40px 1fr 28px; align-items: center; gap: 5px; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-placement-section > div { height: 4px; border-radius: 999px; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }
.lc-placement-section i { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); }
.lc-placement-section strong { text-align: right; font-size: 9px; color: var(--dsw-alias-label-secondary); }
.lc-placement-sections > .lc-text-link { grid-column: 1 / -1; justify-self: start; margin-top: 3px; }
.lc-outline-modules.detailed { display: flex; flex-direction: column; gap: 6px; }
.lc-outline-module.detailed, .lc-outline-module.is-open { display: block; padding: 0; }
.lc-outline-module-head { display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px; border: 0; border-radius: 9px; background: none; text-align: left; }
.lc-outline-module-head:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lc-outline-module-head > span:first-child { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px; border-radius: 7px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-outline-module-head > div { flex: 1; min-width: 0; }
.lc-outline-module-head strong { display: block; font-size: 11.5px; }
.lc-outline-module-head small { display: block; color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.lc-outline-lessons { display: flex; flex-direction: column; gap: 2px; padding: 0 8px 9px 42px; }
.lc-outline-lesson { display: flex; align-items: flex-start; gap: 7px; padding: 6px 7px; border-radius: 7px; background: var(--dsw-alias-bg-base); }
.lc-outline-lesson-dot { width: 5px; height: 5px; margin-top: 5px; flex: 0 0 5px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }
.lc-outline-lesson > div { flex: 1; min-width: 0; }
.lc-outline-lesson strong { display: block; font-size: 10.5px; }
.lc-outline-lesson small { display: block; color: var(--dsw-alias-label-secondary); font-size: 9px; line-height: 1.4; }
.lc-outline-lesson em { display: block; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; font-style: normal; }
.lc-outline-minutes { color: var(--dsw-alias-label-tertiary); font-size: 8px; }
.lc-coach-layer { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; padding: 18px; background: var(--dsw-alias-bg-mask-1); backdrop-filter: blur(3px); border-radius: 20px; }
.lc-coach { width: min(680px, 100%); max-height: 86%; display: flex; flex-direction: column; border: var(--lc-border); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--lc-shadow); overflow: hidden; }
.lc-coach-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 16px 18px 10px; border-bottom: 1px solid var(--dsw-alias-border-l2); }
.lc-coach-head h2 { margin: 2px 0 1px; font-size: 20px; }
.lc-coach-head p { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-coach-body { padding: 14px 18px; overflow-y: auto; }
.lc-coach-start p { margin: 0 0 9px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.lc-mood-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
.lc-mood { min-height: 42px; padding: 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10px; }
.lc-mood:hover { border-color: var(--dsw-alias-border-selected); }
.lc-mood.is-too_hard, .lc-mood.is-a_bit_hard { color: var(--dsw-alias-state-error-primary); }
.lc-mood.is-just_right { color: var(--dsw-alias-state-success-primary); }
.lc-mood.is-too_easy, .lc-mood.is-a_bit_easy { color: var(--dsw-alias-state-business-primary); }
.lc-coach-messages { display: flex; flex-direction: column; gap: 8px; margin: 10px 0; }
.lc-coach-message { display: flex; align-items: flex-start; gap: 7px; max-width: 92%; }
.lc-coach-message.user { align-self: flex-end; justify-content: flex-end; }
.lc-coach-message p { margin: 0; padding: 8px 10px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
.lc-coach-message.user p { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, transparent); color: var(--dsw-alias-label-primary); }
.lc-coach-avatar { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px; border-radius: 50%; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-coach-form { display: flex; flex-direction: column; gap: 7px; }
.lc-coach-form > span { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }
.lc-chip-row { display: flex; flex-wrap: wrap; gap: 4px; }
.lc-chip { padding: 4px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: none; color: var(--dsw-alias-label-secondary); font-size: 9.5px; }
.lc-chip.is-active { border-color: var(--dsw-alias-border-selected); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent); color: var(--dsw-alias-state-business-primary); }
.lc-coach-form textarea { width: 100%; min-height: 62px; padding: 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); outline: 0; font-size: 11px; resize: vertical; }
.lc-coach-form-actions, .lc-coach-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
.lc-coach-actions { padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-coach-suggestion { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-coach-suggestion strong { color: var(--dsw-alias-label-primary); font-size: 12px; }
.lc-coach-actions > div:last-child { display: flex; gap: 4px; flex-wrap: wrap; }
.lc-about { display: flex; flex-direction: column; gap: 13px; }
.lc-about-hero { display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 12px; background: var(--dsw-alias-bg-module-platform); }
.lc-about-hero > div { flex: 1; min-width: 0; }
.lc-about-hero strong { display: block; font-size: 16px; }
.lc-about-hero small { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-about-status { display: flex; align-items: flex-start; gap: 9px; padding: 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-base); }
.lc-about-status > div { flex: 1; min-width: 0; }
.lc-about-status strong { display: block; font-size: 12px; }
.lc-about-status p { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; }
.lc-about-dot { width: 9px; height: 9px; margin-top: 4px; flex: 0 0 9px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary); }
.lc-about-dot.is-green { background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.lc-about-dot.is-red { background: var(--dsw-alias-state-error-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }
.lc-about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.lc-about-grid > div { min-width: 0; padding: 8px 9px; border-radius: 8px; background: var(--dsw-alias-bg-module-platform); }
.lc-about-grid .is-wide { grid-column: 1 / -1; }
.lc-about-grid span { display: block; color: var(--dsw-alias-label-tertiary); font-size: 8.5px; }
.lc-about-grid strong { display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; font-size: 10.5px; }
.lc-about-path { white-space: normal; word-break: break-all; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 9px !important; }
.lc-about-warning { display: flex; align-items: flex-start; gap: 5px; padding: 8px 9px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 9.5px; line-height: 1.5; }
.lc-about-note { display: flex; align-items: flex-start; gap: 5px; color: var(--dsw-alias-label-tertiary); font-size: 9px; line-height: 1.5; }
.lc-about-actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; width: 100%; }
.lc-about-actions .lc-about-release { margin-left: auto; display: inline-flex; align-items: center; gap: 3px; color: var(--dsw-alias-label-secondary); font-size: 10px; text-decoration: none; }
.lc-about-actions .lc-about-release:hover { color: var(--dsw-alias-link); }
.lc-option.is-unsure { border-style: dashed; color: var(--dsw-alias-label-tertiary); }
.lc-option.is-unsure .lc-option-letter { color: var(--dsw-alias-label-tertiary); }
.lc-learner-form { display: flex; flex-direction: column; gap: 11px; }
.lc-learner-form .lc-field > span em { margin-left: 5px; color: var(--dsw-alias-state-error-primary); font-size: 9px; font-style: normal; font-weight: 500; }
.lc-learner-form textarea { width: 100%; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); outline: 0; font-size: 11px; line-height: 1.55; resize: vertical; }
.lc-learner-form textarea:focus { border-color: var(--dsw-alias-border-selected); }
.lc-learner-foot { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.lc-learner-foot .lc-wizard-note { flex: 1; min-width: 240px; }

`
