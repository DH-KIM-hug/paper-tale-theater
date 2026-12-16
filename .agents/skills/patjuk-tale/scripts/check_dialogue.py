#!/usr/bin/env python3
"""동화 기획서의 한국어 대사표를 읽어 모드별 분량과 이름 표기를 확인한다."""

import argparse
from collections import Counter
from pathlib import Path
import re
import sys


def fields(line):
    cells = re.split(r"(?<!\\)\|", line.strip().strip("|"))
    return [cell.strip().replace(r"\|", "|") for cell in cells]


def dialogue(lines):
    required = ("장", "배역", "한국어", "모드")
    header = None
    for number, line in enumerate(lines, 1):
        if not line.lstrip().startswith("|"):
            header = None
            continue
        cells = fields(line)
        if all(key in cells for key in required):
            header = cells
        elif header and not all(re.fullmatch(r":?-+:?", cell) for cell in cells):
            if len(cells) != len(header):
                raise ValueError(f"{number}행의 칸 수가 대사표 제목과 다릅니다.")
            row = dict(zip(header, cells))
            if not all(row[key] for key in required):
                raise ValueError(f"{number}행의 필수 칸이 비었습니다.")
            if row["모드"] not in ("둘 다", "놀이", "읽기"):
                raise ValueError(f"{number}행의 모드를 확인하세요. 둘 다 / 놀이 / 읽기")
            yield number, row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path, help="기획서 Markdown 파일")
    parser.add_argument("--name", action="append", default=[], metavar="B=이현",
                        help="배역 칸의 표시와 조사를 뺀 이름. 여러 번 지정 가능")
    args = parser.parse_args()
    names = {}
    for pair in args.name:
        tag, _, name = pair.partition("=")
        if not tag.strip() or not name.strip() or tag.strip() in names:
            parser.error("--name B=이현 형식으로 표시마다 한 번만 지정하세요.")
        names[tag.strip()] = name.strip()

    path = args.plan
    try:
        rows = list(dialogue(path.read_text(encoding="utf-8-sig").splitlines()))
    except (OSError, ValueError) as error:
        parser.error(str(error))
    if not rows:
        parser.error("장 | 배역 | 한국어 | 모드 열이 있는 대사표를 찾지 못했습니다.")

    modes = Counter(row["모드"] for _, row in rows)
    common = modes["둘 다"]
    print(f"한국어 {len(rows)}줄 {sum(len(r['한국어']) for _, r in rows)}자")
    print(f"공통 {common}줄 / 놀이 전용 {modes['놀이']}줄 / 읽기 전용 {modes['읽기']}줄")
    print(f"놀이 {common + modes['놀이']}줄 / 읽기 {common + modes['읽기']}줄")
    errors = 0
    for tag, name in names.items():
        marker = f"【{tag}】"
        mentions = marked = 0
        for number, row in rows:
            present = name in row["한국어"]
            labeled = marker in row["배역"]
            mentions += present
            marked += labeled
            if present != labeled:
                issue = "표시 누락" if present else "이름 없음"
                print(f"{path}:{number}  {row['장']}장 {marker} {issue}")
                errors += 1
        print(f"{marker} 이름 포함 {mentions}줄 / 표시 {marked}줄")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
