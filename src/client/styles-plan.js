/**
 * Study plan + course outline views (read-only) and the in-content
 * outline → schedule CTA. Theme-token only.
 */
export const PLAN_OUTLINE_CSS = String.raw`
/* ── Outline step CTA (PlanWizard) ───────────────────────────────────── */
.lc-outline-cta {
  display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 8px;
  margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l2);
}


/* ── Starter (零基础) markers + wizard base-level choice ─────────────── */
.lc-starter-chip {
  display: inline-flex; align-items: center; margin-left: 4px; padding: 1px 6px;
  border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary));
  font-size: 10px; line-height: 16px; font-weight: 600; vertical-align: 1px;
}
.lc-starter-picker {
  display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px;
  background: var(--dsw-alias-bg-module-platform);
}
.lc-starter-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.lc-starter-label { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; }
.lc-starter-hint {
  display: flex; align-items: flex-start; gap: 5px; margin: 0;
  color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.5;
}

.lc-profile-block { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
.lc-profile-block .lc-field { margin-bottom: 0; }

/* ── Study plan view ─────────────────────────────────────────────────── */
.lc-pv-stats {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-bottom: 16px;
}
.lc-pv-stat {
  display: flex; flex-direction: column; gap: 3px; padding: 11px 13px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--lc-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
}
.lc-pv-stat > span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; letter-spacing: .04em; text-transform: uppercase; }
.lc-pv-stat > strong { font-size: 20px; letter-spacing: -.03em; line-height: 1.15; }
.lc-pv-courses {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10px; margin-bottom: 18px;
}
.lc-pv-course { display: flex; flex-direction: column; gap: 9px; }
.lc-pv-course-head { display: flex; align-items: flex-start; gap: 9px; }
.lc-pv-glyph {
  display: grid; place-items: center; width: 34px; height: 34px; flex: 0 0 34px;
  border-radius: 10px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-state-business-primary);
}
.lc-pv-course-copy { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
.lc-pv-course-copy strong { font-size: 13.5px; line-height: 1.35; }
.lc-pv-course-copy small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }
.lc-pv-progress { display: flex; align-items: center; gap: 8px; }
.lc-pv-progress .lc-progress { flex: 1 1 auto; }
.lc-pv-progress > span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-pv-modules { display: flex; flex-wrap: wrap; gap: 5px; }
.lc-pv-module-chip {
  display: inline-flex; align-items: center; gap: 5px; max-width: 100%;
  padding: 3px 8px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary); font-size: 10.5px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.lc-pv-module-chip em {
  display: inline-grid; place-items: center; min-width: 15px; height: 15px; padding: 0 4px;
  border-radius: 999px; background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary); font-size: 9.5px; font-style: normal;
}
.lc-pv-course-actions { display: flex; justify-content: flex-end; gap: 6px; flex-wrap: wrap; }
.lc-pv-weeks { display: flex; flex-direction: column; gap: 10px; }
.lc-pv-week .lc-section-title { margin-bottom: 10px; }
.lc-pv-list { display: flex; flex-direction: column; }
.lc-pv-row {
  display: flex; align-items: center; gap: 10px; width: 100%;
  padding: 9px 4px; border: 0; border-top: 1px solid var(--dsw-alias-border-l2);
  background: none; text-align: left; color: inherit; border-radius: 8px;
}
.lc-pv-list .lc-pv-row:first-child { border-top: 0; }
.lc-pv-row:hover, .lc-pv-row:focus-visible { background: var(--dsw-alias-interactive-bg-hover); }
.lc-pv-date { display: flex; flex-direction: column; align-items: flex-start; flex: 0 0 74px; line-height: 1.2; }
.lc-pv-date strong { font-size: 12px; }
.lc-pv-date small { color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.lc-pv-dot { width: 8px; height: 8px; flex: 0 0 8px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }
.lc-pv-row-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.lc-pv-row-main strong { font-size: 12.5px; line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lc-pv-row-main small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lc-pv-duration { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-pv-row > .lc-icon { color: var(--dsw-alias-label-tertiary); }
.lc-pv-empty {
  display: flex; align-items: center; gap: 8px;
  color: var(--dsw-alias-label-tertiary); font-size: 12px;
}

/* ── Course outline view ─────────────────────────────────────────────── */
.lc-ov-courses { display: flex; flex-direction: column; gap: 12px; }
.lc-ov-course { display: flex; flex-direction: column; gap: 12px; }
.lc-ov-head { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 10px; }
.lc-ov-head-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 260px; }
.lc-ov-head-copy strong { font-size: 15px; letter-spacing: -.02em; }
.lc-ov-head-copy small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }
.lc-ov-head-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-left: auto; }
.lc-ov-head > .lc-badge { margin-top: 3px; }
.lc-ov-source {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px;
  padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
  background: var(--dsw-alias-bg-module-platform);
}
.lc-ov-label {
  display: block; margin-bottom: 3px; color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase;
}
.lc-ov-diagnosis p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
.lc-ov-advice ul { margin: 0; padding-left: 16px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.lc-ov-rhythm {
  grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 6px;
  color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5;
}
.lc-ov-modules { display: flex; flex-direction: column; gap: 10px; }
.lc-ov-module { border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-base); overflow: hidden; }
.lc-ov-module-head {
  display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 8px;
  padding: 9px 12px; border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-module-platform);
}
.lc-ov-module-no { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 600; }
.lc-ov-module-head strong { min-width: 0; font-size: 13px; }
.lc-ov-module-head small { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-ov-module-head em { flex-basis: 100%; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-style: normal; line-height: 1.5; }
.lc-ov-lessons { display: flex; flex-direction: column; }
.lc-ov-lesson { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lc-ov-lesson:first-child { border-top: 0; }
.lc-ov-lesson-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.lc-ov-lesson-title {
  display: inline-flex; align-items: center; gap: 4px; padding: 0; border: 0; background: none;
  color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; text-align: left;
}
.lc-ov-lesson-title:hover { color: var(--dsw-alias-state-business-primary); text-decoration: underline; }
.lc-ov-lesson-title .lc-icon { color: var(--dsw-alias-label-tertiary); }
.lc-ov-lesson-meta { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }
.lc-ov-goal { display: flex; gap: 6px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; }
.lc-ov-goal > span {
  flex: 0 0 auto; padding: 0 6px; border-radius: 999px; background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 18px; height: 18px;
}
.lc-ov-points { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px; margin: 0; padding: 0; list-style: none; }
.lc-ov-points li {
  display: flex; flex-direction: column; gap: 1px; padding: 7px 9px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1);
}
.lc-ov-points strong { color: var(--dsw-alias-label-primary); font-size: 11.5px; }
.lc-ov-points span { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
.lc-ov-muted { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }

/* ── Responsive ──────────────────────────────────────────────────────── */
@media (max-width: 1060px) {
  .lc-pv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lc-pv-courses { grid-template-columns: 1fr 1fr; }
  .lc-ov-head-actions { margin-left: 0; width: 100%; justify-content: flex-end; }
}
@media (max-width: 720px) {
  .lc-pv-courses { grid-template-columns: 1fr; }
  .lc-pv-row { flex-wrap: wrap; gap: 4px 8px; }
  .lc-pv-row-main { flex-basis: calc(100% - 130px); }
  .lc-pv-duration { display: none; }
  .lc-pv-date { flex-basis: 64px; }
  .lc-ov-points { grid-template-columns: 1fr; }
  .lc-ov-source { grid-template-columns: 1fr; }
}
`
