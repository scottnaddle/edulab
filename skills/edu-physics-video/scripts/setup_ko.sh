#!/usr/bin/env bash
# 한국어 강의에 필요한 도구를 작업 폴더 안에만 설치한다 (시스템은 건드리지 않는다).
#   bash setup_ko.sh <작업 폴더>
set -euo pipefail
[ $# -eq 1 ] || { echo "사용법: bash setup_ko.sh <작업 폴더>"; exit 2; }
cd "$1"
command -v npm >/dev/null || { echo "없음: Node.js 18 이상을 설치하세요"; exit 1; }

echo "1/2 음성 도구 (.venv)"
PKGS=(numpy requests pillow "edge-tts>=7.2")
if command -v uv >/dev/null 2>&1; then
  [ -d .venv ] || uv venv -q .venv
  uv pip install -q --python .venv/bin/python "${PKGS[@]}"
else
  [ -d .venv ] || python3 -m venv .venv
  .venv/bin/python -m pip install -q "${PKGS[@]}"
fi

echo "2/2 화면 캡처 도구 (node_modules)"
if [ ! -e node_modules/playwright ] || [ ! -e node_modules/ffmpeg-static ]; then
  [ -e package.json ] || echo '{ "name": "explainer-videos", "private": true }' > package.json
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-audit --no-fund --loglevel=error playwright@1.49 ffmpeg-static@^5.3.0
fi
echo "준비 완료: PY=$PWD/.venv/bin/python"
echo "Chrome 이 없으면: npx playwright install chromium"
