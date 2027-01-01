---
name: edu-math-video
description: 수학 문제(도형, 식, 함수, 활용 문제)를 한국어 음성과 자막이 있는 풀이 영상으로 만든다. "풀이 영상", "해설 영상", "문제 풀이 강의", "판서 영상", "수학 설명 영상", "마이크로 러닝", "explainer video", "walkthrough video" 요청에 쓴다. 문제 사진이나 글을 받아 브라우저 미리보기(HTML)를 먼저 만들고, 원할 때만 MP4로 내보낸다. 판서 스타일 4종(chalk 칠판, lab 기하 랩, whiteboard 화이트보드, notebook 모눈노트)과 한국어 음성(edge-tts, MiniMax, macOS say)을 지원한다.
---

# 수학 풀이 영상 만들기 (한국어판)

수학 문제 하나를 16:9, 1920×1080, 한국어 음성·자막 영상으로 만든다. **브라우저 미리보기를 먼저 보여 주고, MP4로 내보낼지는 그다음에 묻는다.**

| 스타일 | 화면 | 어울리는 수업 |
|---|---|---|
| `chalk` 칠판 | 분필 글씨, 동그라미 강조 | 일반, 선생님이 설명하는 느낌 |
| `lab` 기하 랩 | 어두운 배경, 진행 단계, 천천히 도는 입체도형 | 고등 공간도형, 함수 그래프 |
| `whiteboard` 화이트보드 | 마커 글씨, 빨간 꼬리표, 메모지 | 중학교 |
| `notebook` 모눈노트 | 모눈종이, 부엉이 조교, 도장 | 초등, 중1 |

네 스타일은 같은 `lesson.json`을 쓰므로 미리보기에서 바로 바꿔 볼 수 있다.

> **한국어 지원 범위:** 판서형만 한국어를 지원한다. 손그림형(`template/`, `reference/handdrawn-flow.md`)은 원본 그대로 중국어 음성·자막 전용이다. 사용자가 손그림형을 원하면 이 점을 먼저 알린다.

## 경로

- `SKILL` = 이 파일이 있는 폴더, `LESSON` = `SKILL/lesson`
- `WS` = 사용자가 지금 있는 폴더(`$PWD`). 영상 폴더 `PROJ` = `WS/<영문_폴더_이름>/`을 여기에 만든다.
- `PY` = `LESSON/.venv/bin/python` (`scripts/setup_ko.sh`가 만든다)

## 공통 규칙

1. **종료 코드가 0이 아니면 끝난 것이 아니다.** 오류, `warnings`, `layout`을 "경고일 뿐"이라며 넘기지 말고 고친 뒤 진행한다.
2. **키는 사용자만 넣는다.** `WS/.env`에만 두고, 지어내거나 출력하거나 영상 폴더에 쓰지 않는다.
3. **음성보다 미리보기가 먼저다.** `--preview`는 TTS를 부르지 않는다. 여기서 배치와 조사를 모두 고친다.
4. **화면을 직접 본다.** 프레임 모음(`check/sheet_N.png`)을 보고 실제로 본 내용을 보고한다.
5. **MP4는 사용자가 원할 때만 만든다.**
6. **판서의 수식은 모두 LaTeX `$…$`로 쓴다.** `4√3`, `x²`, `1/2` 같은 글자 수식은 빌드에서 거부된다.

## 순서

### 0단계: 환경과 음성 확인 (가장 먼저)

1. `LESSON/node_modules`나 `LESSON/.venv`가 없으면 사용자에게 물어보고 `bash SKILL/scripts/setup_ko.sh`를 실행한다(약 350MB, 한 번만).
2. `WS`에서 `PY SKILL/shared/tts.py check`를 실행한다. 사용자가 엔진을 정했으면 `--tts edge|minimax|say`를 붙인다.
   - `READY`가 나오면 다음 단계로 간다.
   - 종료 코드 1이면 메시지대로 안내하고 사용자의 답을 기다린다. 자세한 내용은 [reference/tts-setup-ko.md](reference/tts-setup-ko.md)
3. 정한 엔진을 `lesson.json`의 `meta.tts`에 적는다.

처음 `edge`를 쓸 때는 **대본이 Microsoft 서버로 전송되며 비공식 접속 방식**이라는 점을 한 번 알린다. 외부로 보내면 안 되는 문제라면 `say`를 쓴다.

### 1단계: 문제를 먼저 정확히 푼다

- 문제를 읽고 끝까지 푼 뒤 다른 방법으로 검산한다. 조건, 구할 것, 핵심 생각 1~2개, 계산, 답을 적어 둔다.
- 문제가 흐리거나 답이 확실하지 않으면 추측하지 말고 묻는다.
- **학년 수준을 넘지 않는다.** 그 학년이 아직 배우지 않은 공식은 쓰지 않는다. 학년을 모르고 풀이가 달라진다면 묻는다.
- 스타일은 묻지 않고 정한다: 초등·중1 `notebook`, 중2·중3 `whiteboard`, 고등 도형·함수 `lab`, 그 밖 `chalk`. `.env`에 `VIDEO_TEMPLATE`이 있으면 그것을 쓴다.

### 2단계부터

[reference/lesson-flow.md](reference/lesson-flow.md)를 읽고 그대로 따른다.

## 참고 문서

- [reference/lesson-flow.md](reference/lesson-flow.md): 대본 → 미리보기 → 음성 → 전달 → MP4
- [lesson/reference/lesson-schema.md](lesson/reference/lesson-schema.md): `lesson.json` 형식, 한국어 읽기 규칙
- [lesson/reference/teaching-guide.md](lesson/reference/teaching-guide.md): 설명 구성과 말투
- [lesson/reference/figures.md](lesson/reference/figures.md): 도형과 그래프
- [reference/tts-setup-ko.md](reference/tts-setup-ko.md): 음성 엔진 설정과 오류
- 예제: `lesson/examples/ko-midpoint`(평면도형), `lesson/examples/ko-parabola`(함수). `prism-de`는 입체도형 작성법을 볼 수 있는 중국어 원본 예제다.
