#!/usr/bin/env bash
# 한국어 판서형에 필요한 것을 lesson/ 폴더 안에만 설치한다 (시스템은 건드리지 않는다).
#   bash setup_ko.sh
set -euo pipefail
LESSON="$(cd "$(dirname "$0")/../lesson" && pwd -P)"
cd "$LESSON"

need() { command -v "$1" >/dev/null 2>&1 || { echo "없음: $1 - $2"; exit 1; }; }
need node "Node.js 18 이상을 설치하세요"
need npm "Node.js 와 함께 설치됩니다"
[ -n "${FFMPEG:-}" ] || command -v ffmpeg >/dev/null 2>&1 || [ -x node_modules/ffmpeg-static/ffmpeg ] || { echo "없음: ffmpeg - macOS 는 brew install ffmpeg"; exit 1; }

echo "1/3 글꼴과 렌더러 (npm)"
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund --loglevel=error

echo "2/3 음성 도구 (lesson/.venv)"
if [ ! -d .venv ]; then
  if command -v uv >/dev/null 2>&1; then uv venv -q .venv; else python3 -m venv .venv; fi
fi
PKGS=(requests "edge-tts>=7.2")
if command -v uv >/dev/null 2>&1; then uv pip install -q --python .venv/bin/python "${PKGS[@]}"; else .venv/bin/python -m pip install -q "${PKGS[@]}"; fi

echo "3/3 브라우저 확인"
if ! node --input-type=module -e "import {launch} from './scripts/browser.mjs'; const b = await launch(); await b.close();" 2>/dev/null; then
  echo "Chrome 이 없어 Chromium 을 내려받습니다"
  npx playwright install chromium
fi
echo "준비 완료"
