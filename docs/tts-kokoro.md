# Local Kokoro TTS (optional)

The listening player prefers a local **Kokoro-82M** neural voice. If the local
service is unavailable it falls back to the system Web Speech voice.

- Model: Kokoro-82M, Apache 2.0, ONNX int8, CPU inference
- Python: kokoro-onnx + soundfile + onnxruntime
- Model directory: `%USERPROFILE%\.dsh\homebody-university\tts\kokoro-onnx`
- Virtual environment: `%USERPROFILE%\.dsh\homebody-university\tts\venv`
- Service: `http://127.0.0.1:18888` (loopback only, text is never uploaded)

## Install

```powershell
$root = "$env:USERPROFILE\.dsh\homebody-university\tts"
$py = "$env:USERPROFILE\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
New-Item -ItemType Directory -Force $root | Out-Null
& $py -m venv "$root\venv"
& "$root\venv\Scripts\python.exe" -m pip install -U kokoro-onnx soundfile
New-Item -ItemType Directory -Force "$root\kokoro-onnx" | Out-Null
curl.exe -L -o "$root\kokoro-onnx\kokoro-v1.0.int8.onnx" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx"
curl.exe -L -o "$root\kokoro-onnx\voices-v1.0.bin" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"
```

## Run

```powershell
& "$root\venv\Scripts\python.exe" -u "<plugin-dir>\tts_server.py" --port 18888 --model "$root\kokoro-onnx\kokoro-v1.0.int8.onnx" --voices "$root\kokoro-onnx\voices-v1.0.bin"
```

The current desktop install starts it at login through
`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\homebody-tts.vbs`.
That file contains machine-specific paths and is intentionally not committed.

## Voices

- `af_heart` (default) — US female, natural
- `af_bella` — US female, brighter
- `af_nicole` — US female, softer
- `am_michael` — US male
- `bf_emma` — UK female
- `bm_george` — UK male

If the service is down, the UI falls back to system speech and shows the reason.
