#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
command -v node >/dev/null || { echo 'Node.js is required for the JavaScript syntax check.'; exit 1; }
node --check app/src/main/assets/game.js
python3 - <<'PY'
from pathlib import Path
import struct
p=Path('app/src/main/assets/assets/lumi-spritesheet.png')
data=p.read_bytes()
if data[:8] != b'\x89PNG\r\n\x1a\n': raise SystemExit('Sprite sheet is not a PNG')
w,h=struct.unpack('>II',data[16:24])
if (w,h)!=(1536,256): raise SystemExit(f'Unexpected sprite sheet size: {(w,h)}')
print('Sprite sheet OK:', (w,h))
PY
printf '\nProject checks passed.\n'
