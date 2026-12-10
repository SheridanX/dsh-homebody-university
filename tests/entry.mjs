import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const page = await browser.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
await page.goto('http://127.0.0.1:4180/tests/entry.html', { waitUntil: 'networkidle' })
const result = await page.evaluate(() => {
  const captured = window.__captured
  const regs = []
  const ctx = {
    effect(fn) { fn(); return () => {} },
    locale: { register() {}, bind() { return (key) => key }, getLocale() { return { active: 'zh' } } },
    slots: { inject(name, cb) { cb() }, register(options, component) { regs.push({ name: options.name, key: options.key, id: options.id, order: options.order, label: options.label, component }) } },
  }
  captured.module.apply(ctx)
  return { id: captured.id, inject: captured.module.inject, hasApp: typeof captured.module.App, hasCSS: typeof captured.module.CSS, regs: regs.map(r => ({ name: r.name, key: r.key, id: r.id, order: r.order, label: r.label ? r.label() : null, component: typeof r.component })) }
})
console.log(JSON.stringify(result, null, 2))
console.log('ERRORS', errors)
await browser.close()
