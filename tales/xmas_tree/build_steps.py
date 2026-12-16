"""python3 tales/xmas_tree/build_steps.py — 녹음용 정보는 빼고 앱용 놀이 순서표를 만든다."""
import json
from pathlib import Path

BOOK = Path(__file__).resolve().parent


def load(file):
    return json.loads((BOOK / file).read_text(encoding="utf-8"))


def dumps(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def build():
    spec = load("voice_script_el.json")
    entries = [
        {k: v for k, v in line.items() if k in ("key", "text", "before", "after", "interaction")}
        for line in spec["lines"]
    ]
    play = {line["key"]: line for line in entries}
    assert len(entries) == len(play)
    for lang in ("el", "en"):
        scenes = load(f"read_script_{lang}.json")["scenes"]
        assert len(scenes) == len(spec["cards"])
        for scene in scenes:
            assert scene["enter"] == spec["enter"].get(scene["set"], [])
            for line in scene["lines"]:
                other = play.get(line["key"])
                if other:
                    assert all(line.get(k) == other.get(k) for k in ("text", "before", "after")), line["key"]
                else:
                    assert line["key"] in ("1.19", "4.16", "5.8")
    return ("/* build_steps.py로 생성. 녹음용 대본을 고친 뒤 다시 만든다. */\n"
            "const XT_STEPS = {\n"
            f"  cards: {dumps(spec['cards'])},\n"
            f"  enter: {dumps(spec['enter'])},\n"
            "  lines: [\n" + "".join("    " + dumps(line) + ",\n" for line in entries)
            + "  ],\n};\n")


if __name__ == "__main__":
    (BOOK / "steps.js").write_text(build(), encoding="utf-8")
