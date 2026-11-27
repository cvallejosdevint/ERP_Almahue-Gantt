"""Transcribe la reunion 2026-11-10 con faster-whisper large-v3 (CUDA float16) + lexico chileno.

Chunks de 30 min: usa toda la GPU por tramo y evita OOM en grabaciones largas.
"""
from __future__ import annotations

import subprocess
import sys
import time
from pathlib import Path

_TOOL = Path(__file__).resolve().parent
_REPO = _TOOL.parents[1]
_LEXICO = _REPO / "tools" / "transcript-lexico"
sys.path.insert(0, str(_TOOL))
sys.path.insert(0, str(_LEXICO))

from normalize import load_hotwords, load_initial_prompt, normalize_chilean_transcript  # noqa: E402
from transcribe_one import _prepend_nvidia_cuda_bins  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

FFMPEG = r"C:\OctoPrint\ffmpeg.exe"
SRC = Path(r"C:\Users\c\Videos\Screen Recordings\Screen Recording 2026-11-10 172233.mp4")
OUT_DIR = _REPO / "docs/reuniones/medios/whisper-local/2026-11-10-reunion"
WAV = OUT_DIR / "audio.wav"
CHUNK_DIR = OUT_DIR / "chunks"
OUT_MD = _REPO / "docs/reuniones/transcripciones/transcripcion-2026-11-10-reunion.md"
OUT_LOCAL = OUT_DIR / "transcripcion-whisper.md"
LOG = OUT_DIR / "transcribe.log"
SEG = 1800  # 30 min


def log(msg: str) -> None:
    line = msg.rstrip()
    print(line, flush=True)
    with LOG.open("a", encoding="utf-8") as fh:
        fh.write(line + "\n")


def extract_wav() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / ".gitignore").write_text("audio.wav\nchunks/\ntranscribe.log\n", encoding="utf-8")
    if WAV.exists() and WAV.stat().st_size > 1_000_000:
        log(f"WAV ya existe: {WAV} ({WAV.stat().st_size} bytes)")
        return
    log("Extrayendo WAV 16 kHz mono...")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(SRC), "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(WAV)],
        check=True,
    )
    log(f"WAV listo: {WAV.stat().st_size} bytes")


def split_wav() -> list[Path]:
    CHUNK_DIR.mkdir(parents=True, exist_ok=True)
    existing = sorted(CHUNK_DIR.glob("chunk_*.wav"))
    if existing and sum(p.stat().st_size for p in existing) > 1_000_000:
        log(f"Chunks ya existen: {len(existing)}")
        return existing
    for old in existing:
        old.unlink()
    pattern = str(CHUNK_DIR / "chunk_%03d.wav")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(WAV), "-f", "segment", "-segment_time", str(SEG), "-c", "copy", pattern],
        check=True,
    )
    return sorted(CHUNK_DIR.glob("chunk_*.wav"))


def main() -> int:
    if LOG.exists():
        LOG.unlink()
    t0 = time.time()
    if not SRC.exists():
        log(f"ERROR: no existe {SRC}")
        return 1
    log(f"Fuente: {SRC} ({SRC.stat().st_size} bytes)")
    extract_wav()
    chunks = split_wav()
    log(f"Chunks: {len(chunks)} x {SEG}s")
    _prepend_nvidia_cuda_bins()
    log("Cargando Whisper large-v3 en CUDA float16 (GPU completa)...")
    model = WhisperModel("large-v3", device="cuda", compute_type="float16")
    prompt = load_initial_prompt()
    hotwords = load_hotwords()

    lines = [
        "# Reunion Almahue 2026-11-10 (Whisper large-v3 + lexico)",
        "",
        "Idioma: es",
        "Modelo: faster-whisper `large-v3` cuda float16 + VAD (chunks 30 min)",
        "Fuente: Screen Recording 2026-11-10 172233.mp4",
        "Normalizacion: tools/transcript-lexico (grafias chilenas y nombres del ERP).",
        "",
    ]

    for i, chunk in enumerate(chunks):
        offset = i * SEG
        log(f"\n--- chunk {i + 1}/{len(chunks)} offset={offset}s ---")
        segments, info = model.transcribe(
            str(chunk),
            language="es",
            vad_filter=True,
            beam_size=5,
            initial_prompt=prompt,
            hotwords=hotwords,
            condition_on_previous_text=False,
        )
        if i == 0:
            lines[2] = f"Idioma: {info.language} (p={info.language_probability:.2f})"
        for seg in segments:
            t = int(seg.start) + offset
            hh, rem = divmod(t, 3600)
            mm, ss = divmod(rem, 60)
            stamp = f"{hh:02d}:{mm:02d}:{ss:02d}" if hh else f"{mm:02d}:{ss:02d}"
            text = normalize_chilean_transcript((seg.text or "").strip())
            if not text:
                continue
            lines.append(f"- [{stamp}] {text}")
            log(f"[{stamp}] {text[:120]}")

        # Checkpoint parcial por si se corta el proceso
        body_partial = "\n".join(lines) + "\n"
        OUT_LOCAL.parent.mkdir(parents=True, exist_ok=True)
        OUT_LOCAL.write_text(body_partial, encoding="utf-8")

    body = "\n".join(lines) + "\n"
    OUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUT_MD.write_text(body, encoding="utf-8")
    OUT_LOCAL.write_text(body, encoding="utf-8")
    elapsed = time.time() - t0
    log(f"\nTranscripcion lista en {elapsed:.0f}s ({elapsed / 60:.1f} min)")
    log(str(OUT_MD))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
