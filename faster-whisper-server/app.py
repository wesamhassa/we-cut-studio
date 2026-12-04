import os, tempfile, secrets, threading
from fastapi import FastAPI, Request, HTTPException
from faster_whisper import WhisperModel
app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=['https://we-cut-studio.vercel.app','https://wesamhassa.github.io'], allow_methods=['POST','GET'], allow_headers=['Authorization','Content-Type'])
lock = threading.Lock()
model = None
@app.get("/health")
def health():
    return {"configured": bool(os.getenv("TRANSCRIBE_TOKEN")), "model": "large-v3"}
@app.post("/transcribe")
async def transcribe(request: Request, language: str = "ar"):
    global model
    token = os.getenv("TRANSCRIBE_TOKEN")
    if not token or not secrets.compare_digest(request.headers.get("authorization", ""), "Bearer " + token):
        raise HTTPException(401, "Unauthorized")
    audio = bytearray()
    async for chunk in request.stream():
        audio.extend(chunk)
        if len(audio) > 4_000_000:
            raise HTTPException(413, "Audio too large")
    if not audio or language not in ("ar", "en", "auto"):
        raise HTTPException(400, "Invalid input")
    from starlette.concurrency import run_in_threadpool
    def run():
        global model
        with lock, tempfile.NamedTemporaryFile(suffix=".wav") as f:
            f.write(audio)
            f.flush()
            if model is None:
                model = WhisperModel("large-v3", device=os.getenv("WHISPER_DEVICE","cpu"), compute_type=os.getenv("WHISPER_COMPUTE","int8"))
            segments, info = model.transcribe(f.name, language=None if language=="auto" else language, beam_size=5, vad_filter=True, word_timestamps=True)
            chunks = [{"text": s.text, "timestamp": [s.start,s.end], "words": [{"text":w.word,"timestamp":[w.start,w.end]} for w in (s.words or [])]} for s in segments]
            return {"text":" ".join(s["text"].strip() for s in chunks), "chunks":chunks}
    return await run_in_threadpool(run)
