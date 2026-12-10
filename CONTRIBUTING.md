# Contributing

Thanks for helping improve Homebody University.

## Development

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/<your-name>/dsh-homebody-university.git
cd dsh-homebody-university
npm ci
npm test
npm run build
```

The browser UI is written in React under `src/client`; the pure learning rules
live in `src/engine.js`; the DSH Host half is `index.js`; the local TTS bridge is
`tts.js` + `tts_server.py`.

## Pull requests

- Keep engine logic pure and testable; add tests under `tests/`.
- Run `npm test` and `npm run build` before opening a PR.
- Do not commit `client.js`, model files, `node_modules`, exported learning data
  or any credentials.
- Describe user-visible changes and update `CHANGELOG.md` when appropriate.

## Commit messages

Use short imperative subjects, for example:

```text
feat: add C++ track placement bank
fix: keep first syllable when speaking after cancel
docs: explain Kokoro setup
```
