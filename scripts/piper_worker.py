"""Synthesizes lesson / TOEFL / vocabulary audio with Piper (open-source, offline, free).

Called by scripts/generate-audio.ts:
  python scripts/piper_worker.py --jobs jobs.json --out public/audio --voices .cache/piper-voices
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--jobs", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--voices", required=True)
    parser.add_argument(
        "--voice-map",
        default='{"female":"en_US-amy-medium","male":"en_US-ryan-medium","narrator":"en_US-amy-medium"}',
    )
    parser.add_argument("--bitrate", type=int, default=32)
    args = parser.parse_args()

    import lameenc
    from piper import PiperVoice, SynthesisConfig

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    voice_map = json.loads(args.voice_map)
    jobs = json.loads(Path(args.jobs).read_text(encoding="utf-8"))
    if not jobs:
        print("[audio] nothing to synthesize")
        return 0

    voices_dir = Path(args.voices)
    loaded: dict[str, PiperVoice] = {}
    needed = {job["role"] for job in jobs}
    for role in needed:
        voice_name = voice_map.get(role, voice_map["narrator"])
        if voice_name in loaded:
            continue
        model = voices_dir / f"{voice_name}.onnx"
        if not model.exists():
            raise SystemExit(f"Missing Piper voice model: {model}")
        loaded[voice_name] = PiperVoice.load(str(model))

    failures = 0
    total = len(jobs)
    for index, job in enumerate(jobs, 1):
        try:
            voice_name = voice_map.get(job["role"], voice_map["narrator"])
            voice = loaded[voice_name]
            sample_rate = voice.config.sample_rate
            pcm = bytearray()
            for chunk in voice.synthesize(job["text"], SynthesisConfig(length_scale=1.0)):
                pcm.extend(chunk.audio_int16_bytes)
            encoder = lameenc.Encoder()
            encoder.set_bit_rate(args.bitrate)
            encoder.set_in_sample_rate(sample_rate)
            encoder.set_channels(1)
            encoder.set_quality(5)
            mp3 = encoder.encode(bytes(pcm)) + encoder.flush()
            (out_dir / f"{job['key']}.mp3").write_bytes(mp3)
        except Exception as error:  # noqa: BLE001 - keep going so one bad line does not stop the batch
            failures += 1
            print(f"[audio] FAILED {job['key']}: {error}", flush=True)
        if index % 100 == 0 or index == total:
            print(f"[audio] {index}/{total} generated", flush=True)

    if failures:
        print(f"[audio] {failures} job(s) failed", flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
