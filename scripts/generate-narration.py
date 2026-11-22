"""Generate static English or neutral Latin American game narration with Edge TTS."""
import argparse
import asyncio
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "public/i18n.js"
OUTPUT = ROOT / "public/experiments/game/audio"
VOICES = {"en": "en-US-GuyNeural", "es": "es-MX-JorgeNeural"}
# Spoken-only respellings. Captions and the transcript keep the real spelling.
# The Spanish voice reads "Python" as "paison"; "Páiton" is closer to the English /ˈpaɪθɒn/ people expect.
PRONUNCIATION = {"es": {"Python": "Páiton"}}


def cues(language):
    script = f"""
import {{ translations }} from {json.dumps(CONTENT.as_uri())};
const story = translations[{json.dumps(language)}].game.story;
console.log(JSON.stringify(story.flatMap(chapter => chapter.cues)));
"""
    result = subprocess.run(["node", "--input-type=module", "-e", script], check=True, capture_output=True, text=True)
    return [(cue["id"], cue["text"]) for cue in json.loads(result.stdout)]


def normalize(source, destination):
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(source),
        "-af", "loudnorm=I=-19:TP=-2:LRA=7",
        "-codec:a", "libmp3lame", "-b:a", "64k", str(destination)
    ], check=True)


def pronounce(text, language):
    for word, spoken in PRONUNCIATION.get(language, {}).items():
        text = text.replace(word, spoken)
    return text


def fingerprint(text, voice, rate):
    """Identifies what an MP3 was generated from, so edited cues are regenerated and untouched ones skipped."""
    return hashlib.sha256(f"{voice}|{rate}|{text}".encode()).hexdigest()[:16]


def load_manifest(output):
    try:
        return json.loads((output / "manifest.json").read_text())
    except (OSError, ValueError):
        return {}


def save_manifest(output, manifest):
    (output / "manifest.json").write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")


async def synthesize(text, voice, rate, raw, attempts):
    """One cue with retries: Edge TTS drops connections now and then (timeouts, no route)."""
    import edge_tts

    for attempt in range(1, attempts + 1):
        try:
            await asyncio.wait_for(edge_tts.Communicate(text, voice=voice, rate=rate).save(str(raw)), timeout=45)
            return
        except (Exception, asyncio.TimeoutError) as error:
            raw.unlink(missing_ok=True)
            if attempt == attempts:
                raise
            wait = min(30, 2 ** attempt)
            print(f"    retry {attempt}/{attempts - 1} in {wait}s ({type(error).__name__})", flush=True)
            await asyncio.sleep(wait)


async def generate(selected, output, language, voice, speed, force=False, attempts=6, full=False):
    rate = f"{(speed - 1) * 100:+.0f}%"
    failed = []
    manifest = load_manifest(output)
    for index, (cue_id, text) in enumerate(selected, 1):
        raw = output / f"{cue_id}.raw.mp3"
        mp3 = output / f"{cue_id}.mp3"
        raw.unlink(missing_ok=True)  # leftover from an interrupted run
        spoken = pronounce(text, language)
        digest = fingerprint(spoken, voice, rate)
        if mp3.exists() and not force and manifest.get(cue_id) == digest:
            print(f"[{index}/{len(selected)}] {language}/{cue_id} (up to date, skipped)", flush=True)
            continue
        print(f"[{index}/{len(selected)}] {language}/{cue_id}", flush=True)
        try:
            await synthesize(spoken, voice, rate, raw, attempts)
            normalize(raw, mp3)
            manifest[cue_id] = digest
            save_manifest(output, manifest)
        except Exception as error:
            print(f"    FAILED {cue_id}: {type(error).__name__}", flush=True)
            failed.append(cue_id)
        finally:
            raw.unlink(missing_ok=True)
        await asyncio.sleep(.4)  # be gentle: bursts can get throttled
    # drop manifest entries and MP3s for cues that no longer exist (only on a full run)
    if full:
        known = {cue_id for cue_id, _ in selected}
        for stale in sorted(set(manifest) - known):
            manifest.pop(stale)
        for mp3 in output.glob("*.mp3"):
            if mp3.stem not in known:
                print(f"    removed orphan {mp3.name}", flush=True)
                mp3.unlink()
        save_manifest(output, manifest)
    if failed:
        raise SystemExit(f"{len(failed)} cue(s) failed: {', '.join(failed)}. Re-run to retry only those.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--language", choices=["en", "es"], default="en")
    parser.add_argument("--voice", help=f"Defaults to {VOICES['en']} (English) or {VOICES['es']} (Latin American Spanish)")
    parser.add_argument("--speed", type=float, default=0.96)
    parser.add_argument("--only", help="Generate only cues containing this text")
    parser.add_argument("--force", action="store_true", help="Regenerate even cues whose text has not changed")
    args = parser.parse_args()

    output = OUTPUT / args.language
    output.mkdir(parents=True, exist_ok=True)
    selected = [(cue_id, text) for cue_id, text in cues(args.language) if not args.only or args.only in cue_id]
    asyncio.run(generate(selected, output, args.language, args.voice or VOICES[args.language], args.speed, args.force or bool(args.only), full=not args.only))


if __name__ == "__main__":
    main()
