![Homebody University preview](preview.svg)

## What this is

Homebody University is a long-running learning manager that lives inside DSH: assess your level, build a course, study a lesson, submit homework, and track weak spots in one loop.

**Since 0.2.0 the English placement test is a real AI conversation**: no fixed question bank — the coach on the left talks with you, while the right pane has the model generating exam items on the spot and grading them immediately, with difficulty following your answers.

## How the English AI assessment works

1. Open **Homebody University** in the sidebar → **New study plan** → English → pick tracks (daily / workplace / travel / exam).
2. The assessment runs in two stages, one thing at a time:
   - **Stage 1 · calibration chat**: the AI coach introduces the format in Chinese, then asks 2–3 everyday questions in English and reacts to your answers. After three replies it wraps up and moves on (or press "Start the test" to skip ahead).
   - **Stage 2 · the test**: the chat folds away and the model generates one structured item at your current CEFR (reading, listening, grammar, vocabulary, writing, or speaking), grades every question with the correct answer and an explanation, and shows the next target level. Ask the coach about an item any time.
3. After at least 3 items, **Generate report** returns the overall CEFR level, per-dimension levels (listening, reading, grammar, vocabulary, writing, speaking) with evidence, plus strengths and gaps.
4. **Plan the outline with AI** then produces 3–4 modules and 9–12 lessons with explanations, example sentences, and practice items; choose your study days and session length to put it on the calendar. The new **Study plan** and **Course outline** sidebar pages let you review the schedule and exactly what each lesson covers.

## Data and privacy

- Assessment transcripts, items, and scores are stored locally in `~/.dsh/homebody-university/assessments/`; the learning record is in `state.json`.
- Model calls use the DSH signed-in model account; the plugin stores no API key.
- Exported JSON can contain personal study records — anonymize before sharing.

## Known limits

- The AI conversational assessment covers English only; math and programming keep the built-in placement test and curriculum.
- Listening items use a local neural voice (Supertonic 3 recommended; download or switch it in Settings → Listening voice, see docs/tts-kokoro.md) and fall back to system speech when no model is installed. Speaking items can be answered with the microphone (browser speech recognition transcribes them) or typed; live two-way voice is not implemented.
- Model calls need the DSH local service and a signed-in model account. When the model is unavailable the UI reports the failure instead of fabricating items.
- Results are model judgments, useful as a reference rather than a formal exam score.
