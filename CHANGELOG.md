# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.8.1] - 2026-12-19

### Fixed
- Interactive function plots now accept `f(x) = x*x` / `y = ...` prefixes and
  implicit multiplication such as `2x`, in addition to `x*x`, `x^2` and
  `sin(x)`; the Host validator matches the browser evaluator.

## [0.8.0] - 2026-12-19

### Changed
- **Lesson workspace redesign.** The lesson page is now an AI tutor chat on the
  left; the practice column is hidden by default and only slides open after
  “我学完了，开始练习”. Learners can chat with the tutor, ask for a simpler
  example, and reveal the practice when ready.
- **Live, interactive micro-lessons.** Each lesson is designed on demand from
  the course outline, the lesson position, the learner profile and a few web
  sources. The Host validates a structured scene with text, callouts, code,
  dialogue, comparisons, step lists, interactive function plots (drag x to see
  f(x)), code trace tables, quick checks and clickable sources.
- **Mermaid-free interactive widgets**: function graph with slider and live
  f(x), step-through code trace, dialogue with translation toggle, compare
  cards, and an ungraded “try it” check.
- Tutor follow-ups are grounded in the lesson, outline and sources, and stream
  as a normal chat reply; “换一种讲法” regenerates the scene.
- Outline projects remain part of the lesson context so each lesson connects
  back to the learner's project.

### Added
- Host `/lesson/scene` (live scene generation + web research + fallback) and
  `src/host/tutor.js` with validation, caching and tests.
- Client `lessonScene` API and `LessonTutor.jsx` interactive renderer.

### Fixed
- The practice column no longer crashes or appears before the lesson; the
  lesson chat scrolls to the newest message only after a learner asks something.
- “以后再说” in the voice setup dialog now actually closes it.
- Lesson pages keep the `codeSubject` fix from 0.7.2.

## [0.7.2] - 2026-12-19

### Fixed
- Opening any lesson crashed with `ReferenceError: codeSubject is not defined`
  because `QuizPanel` used `codeSubject` without receiving it. `LessonView` now
  passes `codeSubject={subject.id === 'programming'}` and `QuizPanel` destructures
  it, restoring lesson pages for English, math and programming.
- Added a client regression test for the `codeSubject` hand-off.

## [0.7.1] - 2026-12-19

### Changed
- Clarified the finish hint and assessment copy: three small tries are enough to
  organise the profile; it is not an exam and can be stopped at any time.
- Added a regression test for discovery prompts, “I don’t know” grading and
  module-project preservation.

## [0.7.0] - 2026-12-19

### Changed
- **Assessment is now a getting-to-know-you process, not an exam.** The wizard
  adds a mandatory “了解你” step before any questions: current role, interests /
  projects the learner wants to build, learning goal, preferred ways of
  learning and starting level. Values are saved to the student profile and
  prefilled next time; the three core fields are required before the AI
  conversation starts.
- The coach chat opens by asking about interests, projects and experience;
  prompts explicitly frame the process as discovery. The item stage is a few
  small “tries” to calibrate the starting point, with friendlier labels and
  copy.
- **“I don't know / 还没学过” option** is appended to every AI choice question
  and every built-in placement multiple-choice question. Grading treats it as
  “not learned yet”, not a careless error: no blame, a one-line explanation,
  and an easier/steady next step.
- **Project-based outlines.** AI outlines now require a hands-on module project
  (the last module is a capstone) and are instructed to use the learner's own
  interests/projects; module projects are kept on the course and shown in the
  report and course outline.
- Grading feedback is framed as coaching: affirm what worked, name the next
  step, and avoid exam-ranking language.

### Fixed
- The local-voice first-run prompt's “以后再说，用系统语音” button now actually
  closes the dialog instead of leaving it on screen.

## [0.6.2] - 2026-12-19

### Fixed
- After the AI assessment report generates an outline, “继续到排期” now jumps
  directly to the schedule step instead of showing the outline confirmation a
  second time. The next click on “生成学习计划” creates the course.
- Added a second “继续到排期” call-to-action below the outline plus a clear hint
  explaining that the course is written only after pressing “生成学习计划”.
- A completed Python assessment session’s outline was used to create its course
  in the local profile so the existing 8-question result is not lost.

## [0.6.1] - 2026-12-18

### Fixed
- Include `src/data/rubrics.js` in the published package. The host assessment
  module imports it at runtime; without it the installed plugin failed to load
  with `ERR_MODULE_NOT_FOUND`.

## [0.6.0] - 2026-12-18

### Added
- **AI assessment for English, math and programming.** The placement flow is two
  stages: a short streaming coach chat calibrates the learner (using the
  self-introduction they wrote), then the chat folds away and the model
  generates structured items one at a time, graded question by question with
  correct answers, explanations and the next target level. The assessment ends
  with a per-topic verdict, strengths/gaps, study advice, and a personalized
  outline (3–4 modules, 9–12 lessons, concepts, examples, practice) that builds
  the course. A "问教练" drawer keeps the coach reachable during the test; a
  "用内置大纲继续" path exists when outline generation fails.
- **Level standards.** A shared rubric defines what each level can and cannot
  do (CEFR for English; L1–L4 for math and programming). The assessment header
  opens a "查看等级标准" panel, and the report shows the definition of the level
  reached.
- **Topic coverage and adaptive ladder.** Math tests six dimensions; programming
  tests track-specific topics (C++: syntax/functions, pointers & memory,
  classes & access, STL, templates, concurrency, IO; C and Python have their
  own lists). Items rotate across untouched topics, and passing a topic (≥80)
  raises that topic one level for a later item; poor results lower it.
- **Background-driven profile.** The wizard collects a free-text introduction
  (role, stack, goals) and offers three starting points (zero beginner / some
  basics / working or project experience at level 2). The coach asks follow-ups
  about the background during calibration, and every prompt (items, grading,
  verdict, outline) receives it. C++ gets one extra domain topic inferred from
  the background (Qt, game dev, server/network, embedded, media/algorithms,
  storage, tooling; otherwise "工程实践"), instead of a hard-coded Qt topic.
- **Zero-beginner paths.** Choosing 零基础 starts at A0/零基础: English from
  letters, vowels/consonants, blending and a first sentence; math from counting,
  addition and the multiplication table; programming from `print`, variables and
  sequential execution. The built-in English curriculum gained a 零基础起步
  module, the old 连读 lesson was rewritten to teach stress/pauses first and to
  explain vowels/consonants, and the demo student starts at zero. Existing
  built-in lessons refresh from the shipped curriculum on load.
- **Answer review (appeal).** Any graded item can be disputed with a written
  reason; the model re-grades it independently, step by step, must address the
  learner's argument, and may keep, raise or lower the score (up to two reviews
  per item). Topic levels and the overall estimate are recalculated.
- **Local neural voices.** Supertonic 3 (99M, 44.1 kHz, CPU real-time, MIT code /
  OpenRAIL-M weights) is the recommended engine; Kokoro-82M and system speech
  remain selectable. Settings → 听力语音 lists models with size/license,
  installs one with a progress bar, switches model and voice, and previews a
  sentence; a first-run dialog offers the recommended download. All installation
  is local (`~/.dsh/homebody-university/tts/`, weights in `~/.cache/supertonic3/`).
- **Speaking answers.** Microphone input for speaking items: local DSH
  voice-input recognition when available, browser speech recognition otherwise,
  and record-and-replay as a fallback; the transcript stays editable.
- **New pages and controls.** Sidebar pages **学习计划** (weekly schedule) and
  **课程大纲** (what each lesson covers); deleting a student profile (Profile
  page and Settings) removes their courses, lessons, attempts and events; code
  in math/programming items renders in monospace blocks with VS Code Dark+
  syntax highlighting for C++/C/Python.
- **Host HTTP face.** `/assessment/session`, `/assessment/message` (SSE),
  `/assessment/phase`, `/assessment/item/next`, `/assessment/item/answer`,
  `/assessment/item/appeal`, `/assessment/verdict`, `/assessment/outline`;
  `/tts/models`, `/tts/install`, `/tts/select`; `/stt/status|prepare|transcribe`
  (only when DSH's voice-input bundle is enabled). Assessment sessions persist
  under `~/.dsh/homebody-university/assessments/`; `/health` reports model and
  voice availability.

### Changed
- Model calls resolve the profile's default provider/model through the DSH model
  service; no API key is stored by the plugin. Auxiliary calls use low reasoning
  effort, bounded tokens and per-call deadlines, with compact retries on
  truncation.
- The assessment UI shows one focused stage at a time and one scroll region;
  the wizard title is smaller, the subtitle/resume banner/stage toolbar and
  wizard footer are gone on the assessment step, and back/restart/ask-coach/
  finish share the header row.
- Code-output grading must trace execution step by step and call out common
  misconceptions (e.g. `cout` inside vs outside a loop); programming item
  generation must use braces and multi-line loop bodies.
- The shipped English curriculum now gates required modules by level so a
  zero-beginner course starts with foundations; the demo student starts at A1
  with the starter module.
- TTS playback is single-channel (starting a new clip stops the previous one).

### Fixed
- Multi-track English placement could not advance because the next-step guard
  compared against all questions instead of answerable ones.
- A resumed assessment could be restored for a different track/subject/base
  choice; sessions now match subject, ordered track list, beginner choice and
  student.
- Long verdicts could be truncated by the token cap; verdict and outline now
  retry once with a compact instruction.
- Speaking items had no microphone control; listening audio could overlap when
  clicked twice.

### Known limitations
- A session tests at most 8 items / 12 chat turns, so with many topics some get
  a single item and may be marked as weak evidence; a dedicated per-topic deep
  assessment is future work.
- Verdicts are model judgments against the rubric, not formal exam results;
  the report allows a manual level override.
- Local voice models require a 300–500 MB download; larger expressive models
  (Chatterbox, IndexTTS, Qwen3-TTS) need a GPU and are not bundled.
- The assessment still requires the DSH model service; failures are reported
  rather than replaced with canned content.
- No automated browser/visual test suite in CI; TTS and UI were verified via
  API smoke tests, SSR harnesses and manual runs.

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
