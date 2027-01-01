# edulab 한국어판

[English (원본)](README.md) · [简体中文 (원본)](README.zh-CN.md) · **한국어**

[wy51ai/edulab](https://github.com/wy51ai/edulab)을 포크해 한국어 수업에 맞게 고치는 저장소입니다. 수학 문제 하나를 한국어 음성과 자막이 있는 판서 풀이 영상으로 만듭니다.

## 한국어 지원 범위

| 스킬 | 상태 |
|---|---|
| `edu-math-video` 판서형(칠판, 기하 랩, 화이트보드, 모눈노트) | **한국어 지원** |
| `edu-math-video` 손그림형 | 중국어 원본 |
| `edu-physics-video`, `edu-chem-video` | 중국어 원본 |
| 그 밖의 웹페이지형 스킬 | 원본 그대로 |

## 설치

```bash
npx skills add scottnaddle/edulab
```

처음 한 번, 설치된 스킬 폴더에서 준비 스크립트를 실행합니다. Node.js 18 이상과 ffmpeg가 필요합니다.

```bash
bash skills/edu-math-video/scripts/setup_ko.sh
```

## 직접 실행하기

```bash
cd skills/edu-math-video/lesson
node scripts/make.mjs examples/ko-midpoint/lesson.json --out /tmp/demo --preview   # 음성 없이 배치 검사
node scripts/make.mjs examples/ko-midpoint/lesson.json --out /tmp/demo             # 한국어 음성 + preview.html
node scripts/render.mjs /tmp/demo                                                  # MP4 (선택)
npm test
```

## 원본에서 바뀐 점

- **음성:** edge-tts 한국어 음성을 기본으로 쓰고, 어절별 시각에 판서와 자막을 맞춥니다. MiniMax 한국어 음성과 macOS Yuna도 고를 수 있습니다.
- **읽기:** 알파벳, 수식, 단위, 개수를 한국어로 읽습니다. 예: `AB=6` → "에이비는 6", `3/4` → "4분의 3"
- **조사 검사:** `AB은`, `MN를`처럼 읽는 소리와 맞지 않는 조사를 음성을 만들기 전에 찾아냅니다.
- **자막과 글꼴:** 어절 단위로 줄을 나누고 한글 글꼴(Gaegu, Jua, Noto Sans KR, Noto Serif KR)을 씁니다.
- **지침과 예제:** 판서형 지침을 한국어와 한국 교과서 기호에 맞게 새로 썼습니다.
- **보안:** Playwright를 1.55.1로 올렸습니다(판서형).

중국어 대본은 자동으로 구분되어 이전처럼 동작합니다.

## 알아 둘 점

- edge-tts는 비공식 도구이며 대본이 Microsoft 서버로 전송됩니다. 상업용 영상이라면 약관을 확인하거나 정식 음성 서비스를 쓰세요.
- MiniMax 한국어 음성은 아직 실제 키로 시험하지 않았습니다.

## 라이선스

Apache-2.0. 원저작자는 WY([@akokoi1](https://x.com/akokoi1))이며, 원본 고지는 [NOTICE](NOTICE)와 [LICENSE](LICENSE)에 있습니다.
