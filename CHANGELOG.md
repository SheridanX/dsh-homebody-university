# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.1.2] - 2026-12-10

### Added
- Clicking the “家里蹲大学 / Homebody University” brand opens a plugin info
  dialog with client version, host version, build time/commit, storage mode,
  data directory, TTS status and a copy-diagnostics action.
- The host exposes `/version` and includes `pluginVersion` in `/health`;
  the client build injects its own version and build time.

### Fixed
- Programming/math placement questions are normalized to `mcq`, so C/C++,
  Python and math self-tests render answerable options.
- English multi-track placement no longer includes an unanswerable note in the
  answerable list; completing all eight sections unlocks the next step.

## [0.1.1] - 2026-12-10

### Fixed
- Programming and math placement banks now receive the missing `type: 'mcq'`
  field, so C/C++/Python/math self-tests render and accept answers again.
- English placement no longer carries an unanswerable multi-track note in the
  answerable list; completing all eight sections enables the next step.

## [0.1.0] - 2026-12-10

Early preview. The product is usable for local testing, but data formats and
plugin interfaces may still change between 0.x releases.

### Added
- DSH plugin with a durable local learning store and browser IndexedDB fallback.
- Student profiles, placement assessment, generated courses, daily lessons,
  quizzes, instant grading, remediation and mastery tracking.
- English, math and programming tracks; English covers listening, reading,
  grammar, writing and speaking.
- Course catalog, calendar, progress/profile views, book import and JSON
  export/import.
- Local Kokoro-82M neural TTS (ONNX int8, CPU) with six English voices and a
  system-speech fallback.
- English track selection (daily / workplace / travel / exam, multi-select).
- Programming tracks for Python, C and C++ with track-specific questions and
  lesson modules.
- Expandable outline with lesson goals/concepts and a difficulty feedback coach.
- Web outline fallback through the renderer when the host cannot reach the
  network.

### Known limitations
- Not production-ready: no real-time two-way voice conversation, no PDF text
  extraction, and no automated browser/end-to-end test suite in CI yet.
- Local Kokoro service is optional and machine-specific; it is installed outside
  the Git repository.
- Course content is generated from the built-in concept graph, not an online
  large model.
