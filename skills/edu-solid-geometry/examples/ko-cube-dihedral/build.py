#!/usr/bin/env python3
"""한국어 예제: 정육면체에서 이면각의 크기 (고등학교 기하, 공간도형).

풀이는 삼수선의 정리로 하고 정사영으로 검산한다. 화면의 모든 값은 sympy 로 계산하며,
법벡터로 구한 값까지 세 방법의 답이 같아야 파일을 만든다.

실행: python3 build.py [출력.html]   (sympy 필요)
"""
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(SKILL / "scripts"), str(SKILL / "lib")]
import bodies  # noqa: E402
import generate  # noqa: E402
import geometry_kernel as gk  # noqa: E402

sp, V, tex = gk.sp, gk.V, gk.tex
EDGE, SCALE = 4, 0.7


def area(p, q, r):
    return sp.simplify((q - p).cross(r - p).norm() / 2)


def build():
    a = sp.Integer(EDGE)
    # 한국 교과서 표기: 윗면 ABCD, 밑면 EFGH, A 아래에 E
    pts = {
        "E": V(0, 0, 0), "F": V(a, 0, 0), "G": V(a, a, 0), "H": V(0, a, 0),
        "A": V(0, 0, a), "B": V(a, 0, a), "C": V(a, a, a), "D": V(0, a, a),
    }
    pts["P"] = gk.midpoint(pts["C"], pts["G"])
    pts["M"] = gk.midpoint(pts["F"], pts["H"])
    F, G, H, P, M = (pts[k] for k in "FGHPM")

    FH, GM, PG, PM = ((q - p).norm() for p, q in ((F, H), (G, M), (P, G), (P, M)))
    s_pfh, s_gfh = area(P, F, H), area(G, F, H)

    # 풀이에서 쓰는 수직 관계와 세 가지 방법의 답을 확인한다
    assert (P - G).dot(F - G) == 0 and (P - G).dot(H - G) == 0, "PG 가 밑면에 수직이 아님"
    assert (G - M).dot(H - F) == 0 and (P - M).dot(H - F) == 0, "삼수선 조건이 맞지 않음"
    cos = sp.simplify(GM / PM)
    by_area = sp.simplify(s_gfh / s_pfh)
    by_normal = sp.Abs(gk.dihedral_cos_from_normals(gk.normal_from_points(P, F, H), V(0, 0, 1)))
    assert sp.simplify(cos - by_area) == 0 and sp.simplify(cos - by_normal) == 0, "세 방법의 답이 다름"
    ans = tex(sp.radsimp(cos))

    three = gk.to_three(pts, scale=SCALE)
    half = EDGE * SCALE / 2
    topo = bodies.cuboid(bottom=("E", "F", "G", "H"), top=("A", "B", "C", "D"))

    def line(p, q, color="emphasis", **kw):
        return {"type": "line", "a": p, "b": q, "color": color, "depthTest": False, **kw}

    def length(p, q, value, **kw):
        return {"type": "measure", "a": p, "b": q, "label": tex(value), **kw}

    model = {
        "target": [half, half * 0.75, half],
        "initialCamera": [7.6, 3.9, 4.6],
        "scale": SCALE,
        "points": three,
        "mathPoints": {k: [float(c) for c in v] for k, v in pts.items()},
        "spheres": list("ABCDEFGHPM"),
        "edges": topo["edges"],
        "elements": {
            "Plane_PFH": {"type": "plane", "pts": ["P", "F", "H"]},
            "Plane_Base": {"type": "plane", "pts": ["E", "F", "G", "H"], "color": "aux"},
            "Plane_GFH": {"type": "plane", "pts": ["G", "F", "H"], "color": "emphasis"},
            "Line_FH": line("F", "H", "plane"),
            "Line_PF": line("P", "F", "plane"),
            "Line_PH": line("P", "H", "plane"),
            "Line_PG": line("P", "G", "normal"),
            "Line_GM": line("G", "M", "normal"),
            "Line_PM": line("P", "M"),
            "Right_G": {"type": "right_angle", "vertex": "G", "a": "P", "b": "M"},
            "Right_M": {"type": "right_angle", "vertex": "M", "a": "G", "b": "F"},
            "Right_PM": {"type": "right_angle", "vertex": "M", "a": "P", "b": "H", "color": "emphasis"},
            "Theta": {"type": "angle", "vertex": "M", "a": "G", "b": "P", "radius": 0.55},
            "Theta_Label": {"type": "angle_label", "vertex": "M", "a": "G", "b": "P", "radius": 0.55, "label": "θ"},
            "Len_EF": length("E", "F", a),
            "Len_PG": length("P", "G", PG),
            "Len_GM": length("G", "M", GM),
            "Len_PM": length("P", "M", PM),
        },
        "draggable": {
            "point": "P", "along": ["G", "C"], "t": 0.5, "step": 6, "slider": True,
            "standardLabel": "모서리 CG의 중점",
            "readouts": [
                {"label": "선분 PG의 길이", "type": "length", "pts": ["P", "G"]},
                {"label": "이면각의 크기 θ", "type": "angle_deg", "pts": ["P", "M", "G"], "unit": "°"},
                {"label": "cos θ", "type": "angle_cos", "pts": ["P", "M", "G"]},
                {"label": "삼각형 PFH의 넓이", "type": "triangle_area", "pts": ["P", "F", "H"]},
                {"label": "정사영 GFH의 넓이", "type": "triangle_area", "pts": ["G", "F", "H"]},
            ],
        },
    }

    lesson = {
        "language": "ko",
        "meta": "고등학교 기하 · 공간도형 · 이면각",
        "title": f"한 모서리의 길이가 {EDGE}인 정육면체 ABCD-EFGH에서 모서리 CG의 중점을 P라 하자. "
                 "평면 PFH와 평면 EFGH가 이루는 예각의 크기를 θ라 할 때, cos θ의 값을 구하시오.",
        "answerLabel": "두 평면이 이루는 각의 코사인 값",
        "answerValue": f"$\\cos\\theta={ans}$",
    }

    tri = ["Plane_PFH", "Line_FH", "Line_PF", "Line_PH"]
    steps = [
        {
            "title": "두 평면을 찾아봅시다",
            "content": (
                rf"<p>정육면체의 한 모서리의 길이가 ${EDGE}$이고, 점 $P$는 모서리 $CG$의 중점이므로</p>"
                rf"$$\overline{{PG}}=\frac{{1}}{{2}}\times {EDGE}={tex(PG)}$$"
                r"<p>구하려는 것은 기울어진 평면 $PFH$와 밑면 $EFGH$가 이루는 각입니다. "
                r"모형을 돌려 두 평면이 어디에서 만나는지 먼저 찾아보세요.</p>"
            ),
            "highlight": ["Plane_Base", "Len_EF", "Len_PG", *tri],
            "cameraPos": {"x": 7.6, "y": 3.9, "z": 4.6},
        },
        {
            "title": "교선에 수직인 두 직선이 필요합니다",
            "content": (
                r"<p>두 평면은 직선 $FH$에서 만납니다. 이 직선이 <strong>교선</strong>입니다.</p>"
                r"<p>이면각의 크기는 교선 위의 한 점에서 <strong>각 평면 위에 교선과 수직으로 그은 두 직선</strong>이 이루는 각의 크기입니다.</p>"
                r"<p>따라서 다음 두 직선을 찾으면 됩니다.</p>"
                r"<ul><li>밑면 $EFGH$ 위에서 $FH$에 수직인 직선</li>"
                r"<li>평면 $PFH$ 위에서 $FH$에 수직인 직선</li></ul>"
            ),
            "highlight": ["Plane_Base", *tri],
            "cameraPos": {"x": 4.6, "y": 5.6, "z": 6.4},
        },
        {
            "title": "삼수선의 정리를 이용합니다",
            "content": (
                r"<p>밑면의 두 대각선 $EG$와 $FH$의 교점을 $M$이라 합시다.</p>"
                r"<ul><li>모서리 $CG$는 밑면에 수직이므로 $\overline{PG}\perp$ (평면 $EFGH$)</li>"
                r"<li>정사각형의 두 대각선은 서로 수직이므로 $\overline{GM}\perp\overline{FH}$</li></ul>"
                r"<p>따라서 <strong>삼수선의 정리</strong>에 의하여</p>"
                r"$$\overline{PM}\perp\overline{FH}$$"
                r"<p>두 직선 $GM$과 $PM$이 모두 교선에 수직이므로, 구하는 각은 $\theta=\angle PMG$입니다.</p>"
            ),
            "highlight": ["Plane_PFH", "Line_FH", "Line_PG", "Line_GM", "Line_PM", "Right_G", "Right_M", "Right_PM"],
            "cameraPos": {"x": 3.6, "y": 5.8, "z": -4.3},
        },
        {
            "title": "직각삼각형 PGM의 변의 길이를 구합니다",
            "content": (
                r"<p>정사각형 $EFGH$의 대각선의 길이는 "
                rf"$\overline{{EG}}={EDGE}\sqrt{{2}}$이고, 점 $M$은 $EG$의 중점이므로</p>"
                rf"$$\overline{{GM}}=\frac{{1}}{{2}}\times {EDGE}\sqrt{{2}}={tex(GM)}$$"
                r"<p>$\angle PGM=90^\circ$이므로 피타고라스 정리에 의하여</p>"
                rf"$$\overline{{PM}}=\sqrt{{{tex(PG)}^2+({tex(GM)})^2}}=\sqrt{{{tex(PM**2)}}}={tex(PM)}$$"
            ),
            "highlight": ["Line_PG", "Line_GM", "Line_PM", "Right_G", "Len_PG", "Len_GM", "Len_PM"],
            "cameraPos": {"x": 7.0, "y": 2.8, "z": -1.6},
        },
        {
            "title": "코사인 값을 구합니다",
            "content": (
                r"<p>직각삼각형 $PGM$에서 $\theta=\angle PMG$의 이웃변은 $GM$, 빗변은 $PM$이므로</p>"
                rf"$$\cos\theta=\frac{{\overline{{GM}}}}{{\overline{{PM}}}}=\frac{{{tex(GM)}}}{{{tex(PM)}}}={ans}$$"
                rf"<p>따라서 구하는 값은 ${ans}$입니다.</p>"
            ),
            "highlight": ["Plane_PFH", "Line_FH", "Line_PG", "Line_GM", "Line_PM", "Right_G", "Theta", "Theta_Label"],
            "cameraPos": {"x": 7.0, "y": 2.8, "z": -1.6},
        },
        {
            "title": "정사영의 넓이로 검산합니다",
            "content": (
                r"<p>점 $P$에서 밑면에 내린 수선의 발은 $G$입니다. 그러므로 삼각형 $PFH$의 밑면 위로의 정사영은 삼각형 $GFH$입니다.</p>"
                rf"$$\triangle PFH=\frac{{1}}{{2}}\times {tex(FH)}\times {tex(PM)}={tex(s_pfh)}$$"
                rf"$$\triangle GFH=\frac{{1}}{{2}}\times {EDGE}\times {EDGE}={tex(s_gfh)}$$"
                r"<p>(정사영의 넓이) $=$ (원래 넓이) $\times\cos\theta$이므로</p>"
                rf"$$\cos\theta=\frac{{{tex(s_gfh)}}}{{{tex(s_pfh)}}}={ans}$$"
                r"<p>앞에서 구한 값과 같습니다.</p>"
            ),
            "highlight": ["Plane_GFH", "Line_PG", *tri],
            "cameraPos": {"x": 6.2, "y": 5.4, "z": 5.0},
        },
        {
            "title": "점 P를 움직여 봅시다",
            "content": (
                r"<p>분홍색 점 $P$를 끌거나 아래쪽 슬라이더를 움직여 모서리 $CG$ 위에서 옮겨 보세요.</p>"
                r"<p><strong>생각해 보기</strong></p>"
                r"<ul><li>점 $P$가 $C$에 가까워지면 $\theta$는 커질까요, 작아질까요?</li>"
                r"<li>삼각형 $PFH$의 넓이가 변해도 정사영의 넓이는 왜 그대로일까요?</li>"
                r"<li>점 $P$가 $C$와 일치할 때 $\cos\theta$의 값을 직접 구해 보세요. 이때 삼각형 $CFH$는 정삼각형입니다.</li></ul>"
            ),
            "highlight": ["Plane_GFH", "Line_PG", "Line_GM", "Line_PM", "Theta", "Theta_Label", *tri],
            "cameraPos": {"x": 5.6, "y": 4.9, "z": -4.0},
        },
    ]
    assert ans in steps[4]["content"] and ans in steps[5]["content"]
    return {"lesson": lesson, "steps": steps, "model": model}


if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd() / "ko-cube-dihedral.html"
    data = build()
    generate.render_html(data, out)
    print(f"만들었습니다: {out}  정답 {data['lesson']['answerValue']}")
