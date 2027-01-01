# 도형

세 가지 `figure.type`이 같은 동작(seg / poly / dot / label / par / rt / angle / text / point)을 쓴다.

## solid3d: 입체도형 (회전 가능)

```jsonc
"figure": {
  "type": "solid3d",
  "points": { "A": [2,0,0], "B": [0,2,0], "C": [0,0,0], "A1": [2,0,2], "B1": [0,2,2], "C1": [0,0,2] },
  "faces": [["A","B","C"], ["A1","B1","C1"], ["A","B","B1","A1"], ["B","C","C1","B1"], ["A","C","C1","A1"]],
  "extra": [{ "name": "D", "mid": ["A","B"] }],
  "given": [["A","C1"]],                            // 문제 그림에 이미 있는, 모서리가 아닌 선분
  "marks": [{ "op": "rt", "v": "C", "a": "A", "b": "B" }],
  "camera": { "home": { "az": 235, "el": 24 } },    // 처음 시점(도)
  "zoom": 0.8
}
```

- **`faces`에 모든 면을 넣는다.** 볼록한 다면체 기준이며 꼭짓점은 둘레 순서로 쓴다. 모서리는 면에서 자동으로 만들고, 보이는 선과 숨은 선(점선)을 프레임마다 계산한다.
- z축이 위쪽이다. `az`는 수평 방향 각, `el`은 내려다보는 각(20~30°가 자연스럽다)이다.
- C를 원점, A를 x축, B를 y축에 두면 `az` 225~235가 교과서에서 흔한 시점이다.
- `extra`의 점은 처음부터 보이고, `{"fig":"point"}`의 점은 말할 때 나타난다.
- 이름표가 겹치면 시점을 바꾸거나 함께 보이는 선을 줄인다.

## plane2d: 평면도형

```jsonc
"figure": {
  "type": "plane2d",
  "points": { "A": [1.2, 3.2], "B": [0, 0], "C": [4, 0] },
  "edges": [["A","B"], ["B","C"], ["C","A"]],
  "extra": [{ "name": "M", "mid": ["A","B"] }],
  "given": [["A","M"]],
  "marks": [{ "op": "rt", "v": "B", "a": "A", "b": "C" }]
}
```

y축이 위쪽이다. 점선은 `"dash": true`로 직접 정한다.

## graph: 함수와 좌표평면

```jsonc
"figure": {
  "type": "graph",
  "view": { "xmin": -2, "xmax": 4, "ymin": -1, "ymax": 7 },
  "tick": 1,                    // 눈금 간격
  "equalAspect": true,          // false 면 x, y 를 따로 늘려 영역을 채운다
  "points": { "P": [1, 2] },
  "labels": false,              // 처음에 점 이름을 숨긴다
  "curves": [{ "f": "x^2-2*x+3", "role": "given" }]   // 처음부터 보이는 곡선(선택)
}
```

- 식에는 `^`와 `sin cos tan sqrt abs log ln exp PI`를 쓸 수 있다. 곱셈은 `2*x`처럼 쓴다.
- 축이나 점근선은 `point`(`"show": false`) 두 개를 먼저 정하고 `seg`에 `"dash": true`를 준다.

## role별 색

| role | 뜻 | chalk | lab | whiteboard | notebook |
|---|---|---|---|---|---|
| edge | 모서리, 원래 선 | 흰색 | 회색 | 파랑 | 검정 |
| given | 문제에 주어진 선분 | 흰색(가늘게) | 회색(가늘게) | 파랑(가늘게) | 검정(가늘게) |
| aux | 보조선 | 하늘색 | 청록(빛남) | 초록 | 파랑 |
| key | 핵심 선 | 노랑(굵게) | 금색(빛남) | 빨강(굵게) | 주황(굵게) |
| tri / plane / plane2 | 강조한 면 | 노랑 / 하늘 / 분홍 | 금 / 청록 / 빨강 | 노랑 / 초록 / 빨강 | 노랑 / 파랑 / 분홍 |
