narration-en:
    uv run --group narration python scripts/generate-narration.py --language en

narration-es:
    uv run --group narration python scripts/generate-narration.py --language es

narration-cue language id:
    uv run --group narration python scripts/generate-narration.py --language {{language}} --only {{id}}
