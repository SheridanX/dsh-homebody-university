"""Local Kokoro-82M TTS server.

The DSH host starts this process once per desktop session. Keeping the model in
a persistent process avoids paying the one-time load cost on every sentence.
Only loopback traffic is accepted and the host proxies requests to it.
"""
import argparse
import io
import json
import threading
import urllib.parse
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
from kokoro_onnx import Kokoro

DEFAULT_VOICE = 'af_heart'
ALLOWED_VOICES = {
    'af_heart', 'af_bella', 'af_nicole', 'af_nova', 'af_sarah', 'af_sky',
    'am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael', 'am_onyx', 'am_puck',
    'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily',
    'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis',
}

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, required=True)
parser.add_argument('--model', required=True)
parser.add_argument('--voices', required=True)
args = parser.parse_args()

kokoro = Kokoro(args.model, args.voices)
lock = threading.Lock()


def synthesize(text, voice, speed):
    if voice not in ALLOWED_VOICES:
        voice = DEFAULT_VOICE
    speed = max(0.6, min(1.3, speed))
    with lock:
        samples, sample_rate = kokoro.create(text, voice=voice, speed=speed, lang='en-us')
    pcm = (np.clip(np.asarray(samples, dtype=np.float32), -1.0, 1.0) * 32767).astype('<i2')
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(int(sample_rate))
        output.writeframes(pcm.tobytes())
    return buffer.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_args):
        return

    def cors(self):
        self.send_header('access-control-allow-origin', '*')
        self.send_header('access-control-allow-methods', 'GET, OPTIONS')
        self.send_header('access-control-allow-headers', 'content-type')

    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path == '/health':
            body = json.dumps({'ok': True, 'voices': sorted(ALLOWED_VOICES)}).encode()
            self.send_response(200)
            self.send_header('content-type', 'application/json')
            self.send_header('content-length', str(len(body)))
            self.cors()
            self.end_headers()
            self.wfile.write(body)
            return
        if parsed.path != '/tts':
            self.send_response(404)
            self.cors()
            self.end_headers()
            return
        query = urllib.parse.parse_qs(parsed.query)
        text = (query.get('text') or [''])[0].strip()
        if not text:
            self.send_response(400)
            self.cors()
            self.end_headers()
            return
        text = text[:2000]
        voice = (query.get('voice') or [DEFAULT_VOICE])[0]
        try:
            speed = float((query.get('speed') or ['0.92'])[0])
        except ValueError:
            speed = 0.92
        try:
            data = synthesize(text, voice, speed)
        except Exception as error:  # keep the server alive for the next request
            body = str(error).encode('utf-8', 'replace')
            self.send_response(500)
            self.send_header('content-type', 'text/plain; charset=utf-8')
            self.cors()
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_response(200)
        self.send_header('content-type', 'audio/wav')
        self.send_header('content-length', str(len(data)))
        self.send_header('cache-control', 'no-store')
        self.cors()
        self.end_headers()
        self.wfile.write(data)


server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
print('READY ' + str(args.port), flush=True)
server.serve_forever()
