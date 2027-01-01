#!/usr/bin/env bash
# Create (or complete) <workspace_root>/.env with empty TTS key slots for the USER to fill in.
#   bash init_env.sh <workspace_root> [engine]     engine = glm | doubao | minimax (whose key is needed now)
# - never overwrites or prints an existing value; only appends the variables that are missing
# - chmod 600, and adds .env to .gitignore when the workspace is a git repo
set -euo pipefail
[ $# -ge 1 ] || { echo "usage: bash init_env.sh <workspace_root> [glm|doubao|minimax]"; exit 2; }
WS="$(cd "$1" && pwd -P)"; ENG="${2:-}"; F="$WS/.env"
touch "$F"; chmod 600 "$F"

has() { grep -q "^$1=" "$F"; }
add() {  # add <comment> <VAR=default>...
  local c="$1"; shift; local need=0
  for kv in "$@"; do has "${kv%%=*}" || need=1; done
  [ $need -eq 1 ] || return 0
  printf '\n# %s\n' "$c" >> "$F"
  for kv in "$@"; do has "${kv%%=*}" || echo "$kv" >> "$F"; done
}

[ -s "$F" ] || echo "# edu-math-video 음성 설정 (이 폴더에서만 쓰입니다). 키는 등호 뒤에 따옴표나 빈칸 없이 넣으세요." >> "$F"
# glm / doubao 는 중국어 강의 전용: 그 엔진을 요청했을 때만 칸을 만든다
[ "$ENG" != glm ] || add "智谱 GLM-TTS：https://bigmodel.cn/usercenter/proj-mgmt/apikeys 创建 API Key" "GLM_API_KEY=" "GLM_VOICE=chuichui"
[ "$ENG" != doubao ] || add "豆包语音合成 2.0：火山引擎控制台 https://console.volcengine.com/speech/new 创建 API Key，音色选 2.0 音色" \
    "DOUBAO_API_KEY=" "DOUBAO_VOICE=zh_male_youyoujunzi_uranus_bigtts"
add "MiniMax (한국어 음성 예: Korean_CalmLady). 국제판 키는 MINIMAX_API_HOST 도 함께 적으세요" "MINIMAX_API_KEY="
grep -q 'EDGE_VOICE' "$F" || printf '\n# 한국어 음성 (선택)\n# EDGE_VOICE=ko-KR-SunHiNeural\n# TTS_SPEED=1.0\n' >> "$F"
has VIDEO_TEMPLATE || has TTS_ENGINE || printf '\n# 선택: 기본 스타일과 음성 엔진\n# VIDEO_TEMPLATE=whiteboard\n# TTS_ENGINE=edge\n' >> "$F"

if git -C "$WS" rev-parse --is-inside-work-tree >/dev/null 2>&1 && ! git -C "$WS" check-ignore -q "$F"; then
  echo ".env" >> "$WS/.gitignore"; echo "added .env to $WS/.gitignore"
fi

case "$ENG" in
  glm) K=GLM_API_KEY ;; doubao) K=DOUBAO_API_KEY ;; minimax) K=MINIMAX_API_KEY ;; *) K="" ;;
esac
echo "ready: $F"
if [ -n "$K" ]; then
  if grep -q "^$K=." "$F"; then echo "$K: filled (value not shown)"; else echo "$K: EMPTY -> the user must fill it in, then come back"; fi
fi
