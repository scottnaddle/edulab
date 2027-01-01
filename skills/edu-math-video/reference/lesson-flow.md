# 판서형 제작 순서

SKILL.md의 0단계(음성 확인)와 1단계(풀이와 검산)를 마친 뒤 시작한다.
`LESSON` = `SKILL/lesson`, `PROJ` = `WS/<영문_폴더_이름>`

## 1. 대본 쓰기: `PROJ/lesson.json`

형식은 [lesson-schema.md](../lesson/reference/lesson-schema.md), 설명 방법은 [teaching-guide.md](../lesson/reference/teaching-guide.md), 도형은 [figures.md](../lesson/reference/figures.md)를 따른다. `LESSON/examples/ko-midpoint/lesson.json`을 본보기로 삼는다.

- `intro`에 문제 원문을 나누어 넣는다. 없으면 빌드가 통과하지 않는다.
- `meta`에 `title`, `grade`, `topic`, `style`, `tts`, `problem`, `answer`를 쓴다.
- 소문항마다 scene을 하나 두고, 그 안에서 조건 확인 → 생각 → 판서 → 정리 순으로 beat를 쓴다.
- beat 하나는 말 한두 문장(`say`)과 그동안 일어나는 동작(`do`)이다. 동작은 `"at": "말 속의 단어"`로 맞춘다.
- 판서 한 줄은 한글 20자 안팎으로 쓴다. 결론은 `!!…!!`로 감싸고 `{"emph": "last"}`를 붙인다.
- 도형 좌표는 1단계에서 구한 실제 값을 써서 문제와 그림을 일치시킨다.

## 2. 무료 미리보기

```bash
node LESSON/scripts/make.mjs PROJ/lesson.json --preview
```

종료 코드 3은 고칠 것이 남았다는 뜻이다. `warnings`와 `layout`을 모두 0건으로 만든다.

| 메시지 | 고치는 법 |
|---|---|
| `조사가 읽는 소리와 맞지 않습니다` | 제안대로 바꾼다: `AB은` → `AB는`, `MN를` → `MN을` |
| `기호 "<" 는 … speak 에 쓰세요` | 그 beat에 `speak`를 넣어 읽을 말을 직접 쓴다 |
| `수식은 $…$(KaTeX)로 쓰세요` | 판서의 글자 수식을 LaTeX로 바꾼다 |
| `앵커를 찾지 못했습니다` | `at`의 단어가 그 `say`에 그대로 있는지 확인한다 |
| `overflow-x` / `overflow-y` | 줄을 나누거나 줄인다 / scene을 나눈다 |
| `label-overlap`, `label-under-*` | `figure.zoom`, 시점, 함께 보이는 선의 수를 조절한다 |

그다음 `sheets`의 프레임 모음을 보고 도형이 문제와 맞는지, 강조한 선이 잘 보이는지 확인한다.

## 3. 실제 음성

```bash
node LESSON/scripts/make.mjs PROJ/lesson.json
```

문장별로 저장해 두므로 고친 문장만 다시 만든다. `warnings`와 `layout`은 여기서도 0건이어야 한다.

## 4. 전달

`PROJ/preview.html`을 열고 한 번에 알린다.

- 재생 방법: 화면 클릭 재생·멈춤, ←/→ 5초 이동, 오른쪽 아래에서 스타일 변경
- 길이, 스타일, 음성 엔진, 문제의 답, 자막 파일 `PROJ/subtitles.srt`
- **소리는 직접 들을 수 없으므로 들어 봐 달라고 부탁한다.** 수식을 읽는 문장을 짚어 준다.

이어서 한 가지만 묻는다: "MP4로 내보낼까요?" 처음부터 MP4를 요청했다면 묻지 않는다.
미리보기는 이 컴퓨터의 글꼴 파일을 쓰므로 다른 사람에게 보내려면 MP4가 필요하다.

## 5. MP4 (원할 때만)

1. 어떤 스타일로 내보낼지 확인한다. 바꾼다면 `meta.style`을 고치고 3번 명령을 다시 실행한다. 스타일마다 판서 폭이 달라 배치를 다시 검사해야 한다.
2. 렌더링한다.
   ```bash
   node LESSON/scripts/render.mjs PROJ
   ```
3. `ffprobe`로 길이와 1920×1080을 확인하고 프레임 2~3장을 본 뒤, `video.mp4`와 `cover.png`의 경로를 알린다.

## 문제가 생기면

| 증상 | 해결 |
|---|---|
| `필요한 파이썬 패키지가 없습니다` | `bash SKILL/scripts/setup_ko.sh` |
| `음성 생성 실패` | 위쪽 출력에서 어느 문장인지 확인한다. 나머지 문장은 저장돼 있다 |
| `--preview 로 만든 결과라 음성이 없습니다` | `--preview` 없이 다시 빌드한다 |
| 코드를 고친 뒤 | `cd LESSON && npm test` |
