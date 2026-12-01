"""Transcribe las 3 grabaciones del 2026-12-01 (2 Almahue + GoSocket)."""
from __future__ import annotations

import shutil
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
SEG = 1800
SRC_DIR = Path(r"C:\Users\c\Videos\Screen Recordings")
DRIVE_WEEK = Path(r"G:\Mi unidad\ERP ALMHAUE\Sesiones\Semana 20 - 2026-11-30 a 2026-12-06")

JOBS = [
    {
        "date": "2026-12-01-r1",
        "src": SRC_DIR / "Screen Recording 2026-12-01 100831.mp4",
        "out_dir": _REPO / "docs/reuniones/medios/whisper-local/2026-12-01-reunion-1",
        "out_md": _REPO / "docs/reuniones/transcripciones/transcripcion-2026-12-01-reunion-1.md",
        "title": "# Reunion Almahue 2026-12-01 manana 10:08 (Whisper large-v3 + lexico)",
        "fuente": "Screen Recording 2026-12-01 100831.mp4 (inicio 10:08 Chile / 13:08 UTC)",
        "drive_dir": DRIVE_WEEK / "2026-12-01 Reunion 1 - 1008",
    },
    {
        "date": "2026-12-01-r2",
        "src": SRC_DIR / "Screen Recording 2026-12-01 112706.mp4",
        "out_dir": _REPO / "docs/reuniones/medios/whisper-local/2026-12-01-reunion-2",
        "out_md": _REPO / "docs/reuniones/transcripciones/transcripcion-2026-12-01-reunion-2.md",
        "title": "# Reunion Almahue 2026-12-01 11:27 (Whisper large-v3 + lexico)",
        "fuente": "Screen Recording 2026-12-01 112706.mp4 (inicio 11:27 Chile / 14:27 UTC)",
        "drive_dir": DRIVE_WEEK / "2026-12-01 Reunion 2 - 1127",
    },
    {
        "date": "2026-12-01-gosocket",
        "src": SRC_DIR / "Screen Recording 2026-12-01 121839.mp4",
        "out_dir": _REPO / "docs/reuniones/medios/whisper-local/2026-12-01-gosocket",
        "out_md": _REPO / "docs/reuniones/transcripciones/transcripcion-2026-12-01-gosocket.md",
        "title": "# Reunion GoSocket 2026-12-01 12:18 (Whisper large-v3 + lexico)",
        "fuente": "Screen Recording 2026-12-01 121839.mp4 (inicio 12:18 Chile / 15:18 UTC)",
        "drive_dir": DRIVE_WEEK / "2026-12-01 Reunion GoSocket - 1218",
    },
]


def log(path: Path, msg: str) -> None:
    line = msg.rstrip()
    print(line, flush=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as fh:
        fh.write(line + "\n")


def extract_wav(src: Path, wav: Path, log_path: Path) -> None:
    wav.parent.mkdir(parents=True, exist_ok=True)
    (wav.parent / ".gitignore").write_text(
        "audio.wav\nchunks/\ntranscribe.log\nconsole.log\n", encoding="utf-8"
    )
    if wav.exists() and wav.stat().st_size > 1_000_000:
        log(log_path, f"WAV ya existe: {wav} ({wav.stat().st_size} bytes)")
        return
    log(log_path, "Extrayendo WAV 16 kHz mono...")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(src), "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(wav)],
        check=True,
    )
    log(log_path, f"WAV listo: {wav.stat().st_size} bytes")


def split_wav(wav: Path, chunk_dir: Path, log_path: Path) -> list[Path]:
    chunk_dir.mkdir(parents=True, exist_ok=True)
    existing = sorted(chunk_dir.glob("chunk_*.wav"))
    if existing and sum(p.stat().st_size for p in existing) > 1_000_000:
        log(log_path, f"Chunks ya existen: {len(existing)}")
        return existing
    for old in existing:
        old.unlink()
    pattern = str(chunk_dir / "chunk_%03d.wav")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(wav), "-f", "segment", "-segment_time", str(SEG), "-c", "copy", pattern],
        check=True,
    )
    return sorted(chunk_dir.glob("chunk_*.wav"))


def sync_drive(job: dict, out_md: Path, log_path: Path) -> None:
    drive_dir: Path = job["drive_dir"]
    try:
        drive_dir.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        log(log_path, f"Drive omitido ({exc})")
        return
    dest_md = drive_dir / "transcripcion.md"
    shutil.copy2(out_md, dest_md)
    local_whisper = job["out_dir"] / "transcripcion-whisper.md"
    if local_whisper.exists():
        shutil.copy2(local_whisper, drive_dir / "transcripcion-whisper.md")
    log(log_path, f"Drive listo: {drive_dir}")


def transcribe_job(model: WhisperModel, prompt: str, hotwords: str, job: dict) -> int:
    src: Path = job["src"]
    out_dir: Path = job["out_dir"]
    wav = out_dir / "audio.wav"
    chunk_dir = out_dir / "chunks"
    out_md: Path = job["out_md"]
    out_local = out_dir / "transcripcion-whisper.md"
    log_path = out_dir / "transcribe.log"
    if log_path.exists():
        log_path.unlink()
    t0 = time.time()
    if not src.exists():
        log(log_path, f"ERROR: no existe {src}")
        return 1
    log(log_path, f"Fuente: {src} ({src.stat().st_size} bytes)")
    extract_wav(src, wav, log_path)
    chunks = split_wav(wav, chunk_dir, log_path)
    log(log_path, f"Chunks: {len(chunks)} x {SEG}s")

    lines = [
        job["title"],
        "",
        "Idioma: es",
        "Modelo: faster-whisper `large-v3` cuda float16 + VAD (chunks 30 min)",
        f"Fuente: {job['fuente']}",
        "Normalizacion: tools/transcript-lexico (grafias chilenas y nombres del ERP).",
        "",
    ]

    for i, chunk in enumerate(chunks):
        offset = i * SEG
        log(log_path, f"\n--- chunk {i + 1}/{len(chunks)} offset={offset}s ---")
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
            log(log_path, f"[{stamp}] {text[:120]}")

        out_local.write_text("\n".join(lines) + "\n", encoding="utf-8")

    body = "\n".join(lines) + "\n"
    out_md.parent.mkdir(parents=True, exist_ok=True)
    out_md.write_text(body, encoding="utf-8")
    out_local.write_text(body, encoding="utf-8")
    elapsed = time.time() - t0
    log(log_path, f"\nTranscripcion lista en {elapsed:.0f}s ({elapsed / 60:.1f} min)")
    log(log_path, str(out_md))
    sync_drive(job, out_md, log_path)
    return 0


def main() -> int:
    _prepend_nvidia_cuda_bins()
    print("Cargando Whisper large-v3 en CUDA float16...", flush=True)
    model = WhisperModel("large-v3", device="cuda", compute_type="float16")
    prompt = load_initial_prompt()
    hotwords = load_hotwords()
    rc = 0
    for job in JOBS:
        print(f"\n===== {job['date']} =====", flush=True)
        rc |= transcribe_job(model, prompt, hotwords, job)
    return rc


if __name__ == "__main__":
    raise SystemExit(main())
