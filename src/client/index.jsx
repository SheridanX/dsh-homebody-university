/**
 * Browser half of the Homebody University bundle. It registers one sidebar
 * entry and one global main panel; the panel owns the complete learning UI.
 */
import React from 'react'
import { App } from './App.jsx'
export { App }
import { CSS } from './styles.js'
import { en, zh, makeT } from './locales.js'
import { Icon } from './icons.jsx'
import { ErrorBoundary } from './common.jsx'

export const NS = 'learningCenter'
export { CSS, makeT }
export const PANEL_ID = 'homebody-university'
export const inject = ['slots', 'locale']

export function LearningPanelIcon({ size = 18 }) {
  return <Icon name="brain" size={size} />
}

/** Slot page component; the translator comes from the closure below. */
function makePage(t, lang) {
  return function Page() {
    return (
      <>
        <style>{CSS}</style>
        <ErrorBoundary><App t={t} lang={lang} /></ErrorBoundary>
      </>
    )
  }
}

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'homebody-university: dictionaries')
  const t = ctx.locale.bind(NS)
  const lang = ctx.locale.getLocale().active
  const Page = makePage(t, lang)
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: PANEL_ID,
    order: 12,
    label: () => t('panel'),
    locale: NS,
  }, LearningPanelIcon))
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: PANEL_ID,
    locale: NS,
  }, Page))
}
