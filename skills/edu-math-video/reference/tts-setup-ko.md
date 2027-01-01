# 한국어 음성 설정

| 엔진 | 준비 | 특징 | 기본 음성 |
|---|---|---|---|
| `edge` (기본) | `setup_ko.sh`가 설치, 키 없음 | 무료. 어절별 시각을 주어 판서가 말에 맞는다. 비공식 접속 방식이라 막힐 수 있다 | `ko-KR-SunHiNeural` |
| `minimax` | `MINIMAX_API_KEY` | 유료. 어절별 시각을 요청한다. **한국어판에서 실제 키로 시험하지 않았다** | `Korean_CalmLady` |
| `say` | macOS 기본 | 오프라인. 기계음이 두드러진다. 시각은 글자 위치로 어림한다 | `Yuna` |

`glm`과 `doubao`는 중국어 강의 전용이라 한국어 강의에서는 선택할 수 없다.

**선택 순서:** `--tts` > `lesson.json`의 `meta.tts` > `.env`의 `TTS_ENGINE` > 자동(MiniMax 키가 있으면 minimax, 없으면 edge)

## 확인

```bash
cd WS && PY SKILL/shared/tts.py check            # 한국어 기준. 중국어는 --lang zh
```

## 음성과 속도 바꾸기: `WS/.env`

```
TTS_ENGINE=edge
EDGE_VOICE=ko-KR-InJoonNeural
TTS_SPEED=0.95
```

- 쓸 수 있는 edge 한국어 음성: `LESSON/.venv/bin/edge-tts --list-voices | grep ko-KR`
- MiniMax 한국어 음성 목록: https://platform.minimax.io/docs/faq/system-voice-id
- 음성, 속도, 엔진을 바꾸면 모든 문장을 새로 만든다. 유료 엔진이면 비용이 다시 든다고 먼저 알린다.

## MiniMax 키

1. `bash SKILL/scripts/init_env.sh "$PWD" minimax`로 `.env`에 빈칸을 만든다.
2. 사용자에게 `.env` 경로와 `MINIMAX_API_KEY=` 줄을 알려 주고 직접 채우게 한 뒤, 답을 기다린다.
3. 국제판 키라면 `MINIMAX_API_HOST`를 그 계정의 API 문서에 나온 주소로 바꾼다. 기본값은 중국 주소다.
4. `check`에서 `READY`가 나오면 계속한다.

## 사용 조건

edge-tts는 Microsoft Edge의 읽어 주기 기능에 접속하는 비공식 도구다. 상업용이나 대량 배포 영상이라면 약관을 확인하거나 정식 계약이 있는 음성 서비스를 쓴다. 대본은 edge와 minimax 모두 외부 서버로 전송된다.
