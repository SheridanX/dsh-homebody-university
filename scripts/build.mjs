import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const buildTime = new Date().toISOString()
const buildCommit = process.env.GITHUB_SHA || 'local'
await mkdir(path.join(root, 'build'), { recursive: true })
await build({
  entryPoints: [path.join(root, 'src/client/index.jsx')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: ['es2020'],
  external: ['react'],
  outfile: path.join(root, 'build/client.bundle.cjs'),
  jsx: 'transform',
  loader: { '.js': 'jsx' },
  define: {
    'process.env.NODE_ENV': '"production"',
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_TIME__: JSON.stringify(buildTime),
    __BUILD_COMMIT__: JSON.stringify(buildCommit),
  },
  legalComments: 'none',
  logLevel: 'info',
})
const code = await readFile(path.join(root, 'build/client.bundle.cjs'), 'utf8')
const wrapped = 'window.__ModuleLoader__.load({\n' +
  "  id: '@local/dsh-homebody-university',\n" +
  '  factory(require) {\n' +
  '    const module = { exports: {} };\n' +
  '    const exports = module.exports;\n' +
  code + '\n' +
  '    return module.exports;\n' +
  '  },\n' +
  '});\n'
await writeFile(path.join(root, 'client.js'), wrapped)
console.log('client.js', wrapped.length, 'bytes')
