narration-en:
    uv run --group narration python scripts/generate-narration.py --language en

narration-es:
    uv run --group narration python scripts/generate-narration.py --language es

narration-cue language id:
    uv run --group narration python scripts/generate-narration.py --language {{language}} --only {{id}}

test-setup:
    pnpm exec playwright install chromium

test:
    pnpm test

test-unit:
    pnpm test:unit

test-e2e:
    pnpm test:e2e

test-visual:
    pnpm test:e2e --grep @visual

test-visual-update:
    pnpm test:e2e --grep @visual --update-snapshots
