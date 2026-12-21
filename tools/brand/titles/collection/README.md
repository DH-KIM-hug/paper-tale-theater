# 표지 글씨 비교

[비교 화면](index.html)은 같은 책에 같은 삽화를 쓰고 제목만 바꾼다. 한글과 영어는 각각 선택한다. 선택은 브라우저의 로컬 저장소에 남는다. **고른 표지**에서 제목을 누르면 변경할 수 있다. 선택한 쪽을 다시 누르면 해제된다. **선택 목록 저장**은 제목과 언어, 선택한 안을 탭으로 구분해 텍스트 파일로 내보낸다.

- [새로 만든 35권](index.html#group=fresh)과 [먼저 본 세 권](index.html#group=sample)이 기본 목록이다. [출시 보류 한 권](index.html#group=study)은 따로 본다.
- [책장 크기](index.html#view=shelf)에서는 표지 한 장이 200 × 150 CSS 픽셀이다. [글씨만](index.html#view=ink)은 새 글자의 모양을 단색으로 비교한다. [영어 표지](index.html#lang=en)에서도 같은 기능을 쓸 수 있다.
- 표지를 누르면 두 안이 확대된다. 좌우 방향키로 다음 책과 이전 책을 볼 수 있고 Esc로 닫는다.

## 글자 원본

`source/drawn.py`에 직접 그린 글자의 윤곽이 있다. `source/lettering.py`는 이 윤곽과 [서체 원본](SOURCES.md)을 조합한다. `source/`의 `fables.py`, `heritage.py`, `animals.py`, `magic.py`, `palace.py`, `winter.py`가 책마다 한글과 영어의 글자 모양, 색, 자간, 줄바꿈과 배치를 정한다. 각 책의 첫 네 수는 표지에서 제목의 가로 중심, 위 여백, 최대 너비, 최대 높이를 백분율로 나타낸다.

`letters/`의 한글 `<id>.svg`와 영어 `<id>_en.svg`는 모두 고정된 경로로 저장한다. `_solid.svg`는 단색판이다. 먼저 만든 〈팥죽할멈과 호랑이〉, 〈라푼젤〉, 〈나의 빨간 자동차〉는 [앞선 시안](../cover-study/letters/)에서 가져온다. `books.js`는 생성 파일이다. 앱의 기존 제목과 카드 그림은 `assets/thumbs/`에서 읽기만 한다.

## 다시 만들기

다음 명령은 프로젝트 맨 위에서 실행한다. 저장된 SVG와 비교 화면은 빌드 없이 바로 열 수 있다. **오프라인 파일과 PDF에는 출시 보류 작품도 포함된다.** 검토용으로만 사용한다.

```sh
DIR=tools/brand/titles/collection/source
CACHE=assets/raw/titles/outline-fonts
# 기존 SVG와 카드 그림을 오프라인 HTML 한 파일로 묶기
node "$DIR/pack.cjs"

# 글자 원본을 편집했을 때만 다시 그리기
python3 -m venv assets/raw/titles/proof-env
source assets/raw/titles/proof-env/bin/activate
python3 -m pip install fonttools==4.67.0 uharfbuzz==0.57.0
python3 "$DIR/fetch_fonts.py" "$CACHE"
python3 -B "$DIR/build.py" "$CACHE"
node "$DIR/pack.cjs"

# 책장 크기에서 겹침과 잘림 검사. Chrome과 playwright-core가 필요하다.
node "$DIR/check.cjs"

# 같은 브라우저로 비교 PDF와 모음 그림 출력
python3 -m pip install pymupdf
PYTHON=python3 node "$DIR/print.cjs"
```

`build.py`는 작품 목록과 한글·영어 제목을 검사한 뒤 SVG와 `books.js`를 쓴다. `print.cjs`는 오프라인 HTML도 함께 갱신한다. 결과는 `assets/raw/titles/preview/collection/`에 생긴다. `index.html`은 단독으로 열 수 있다. `all-ko.pdf`와 `all-en.pdf`에는 한 쪽당 세 권씩 39권이 들어가며, 마지막 권에 출시 보류 표시가 있다. `all-ko.jpg`와 `all-en.jpg`에는 공개 38권의 새 표지만 모았다.
