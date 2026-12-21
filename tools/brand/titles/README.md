# 동화 제목 비교

## 이야기 속 모양으로 그린 여섯 권

[한글 표지 비교](story-letters/index.html)에서 앱 표지, 지난 시안, 이번 시안을 같은 그림 위에 놓고 본다. 〈아기 돼지 삼형제〉는 ‘종이 질감’과 ‘간결한 획’을 전환할 수 있다. [글씨만 보기](story-letters/index.html#view=ink)와 [책장 크기](story-letters/index.html#view=shelf)에서 글자의 모양과 가독성을 따로 확인한다. [원본과 출력 방법](story-letters/README.md)을 참고한다.

## 39권 표지 비교

[새 표지 비교](collection/index.html)에서 한글과 영어 제목을 책별로 고를 수 있다. 기본 화면은 새로 만든 35권과 아래의 세 권이다. [출시 보류](collection/index.html#group=study)에는 〈산타 할아버지가 선물 준대!〉 한 권만 둔다. 앱에서 쓰는 표지 파일과 공개 설정은 그대로 유지한다.

[책장 크기](collection/index.html#view=shelf) · [글씨만](collection/index.html#view=ink) · [영어 표지](collection/index.html#lang=en) · [편집과 PDF 출력](collection/README.md)

## 앞서 본 세 권의 새 표지

[새 시안 비교](cover-study/index.html)에서 **앱과 비교**를 누르면 현재 앱의 표지가 왼쪽에, **직전과 비교**를 누르면 줄무늬와 머리채, 바퀴를 더했던 시안이 왼쪽에 나온다. 오른쪽은 이번 시안이다. [책장 크기](cover-study/index.html#shelf)에서는 가로 200px, 세로 150px로 세 안을 비교한다. 한글과 영어를 모두 볼 수 있고 한글 〈라푼젤〉은 세로 배치도 확인할 수 있다. 앱의 제목 파일은 그대로 두었다.

| 책 | 글자에서 볼 곳 |
| --- | --- |
| 팥죽할멈과 호랑이 | 목판처럼 두꺼운 획을 썼다. 작은 ‘과’ 다음에 ‘호랑이’가 한 걸음 성큼 나오듯 두 줄의 크기와 높이를 달리했다. |
| 라푼젤 | ‘라’의 긴 세로획은 아래로 내려와 감기고, 뒤의 두 받침은 끝이 살짝 올라간다. 영어에서는 R과 p의 곡선이 이 흐름을 이어받는다. |
| 나의 빨간 자동차 | ‘빨간’과 Red에 차체의 빨강을 썼다. 윗줄은 짧게 모으고 아래의 둥근 글자는 완만한 언덕처럼 놓았다. |

세 권의 글자 원본은 `cover-study/letters/`에 있다. `plain-`으로 시작하는 파일은 직전 시안이고, `_solid`는 글자 윤곽을 비교하는 단색판이다. 표지 위 위치와 크기는 `cover-study/covers.js`에서 조정한다.

## 지난 손글씨와 그림 글씨 비교

[비교 화면](index.html)의 첫 화면에는 기존 앱 글씨와 그림 글씨를 나란히 놓았다. 상단에서 **세 가지 나란히**를 고르면 지난 손글씨를 가운데에 놓고 비교할 수 있다. 어느 표지든 누르면 확대된다. 키보드에서는 좌우 방향키로 앞뒤 동화를 보고 Esc로 닫는다.

이 폴더는 검토용이다. 동화 앱이 읽는 `assets/thumbs/*_lt*.webp`와 표지 삽화는 그대로 둔다.

## 바로 열기

- [기존 글씨와 그림 글씨](https://dh-kim-hug.github.io/paper-tale-theater/tools/brand/titles/?v=3)
- [세 가지 나란히](https://dh-kim-hug.github.io/paper-tale-theater/tools/brand/titles/?v=3#view=all)
- [그림 글씨만](https://dh-kim-hug.github.io/paper-tale-theater/tools/brand/titles/?v=3#view=illustrated)
- [영어로 비교하기](https://dh-kim-hug.github.io/paper-tale-theater/tools/brand/titles/?v=3#lang=en)
- [크리스마스 표지 확대](https://dh-kim-hug.github.io/paper-tale-theater/tools/brand/titles/?v=3#book=xmas_tree&view=all)

주소의 `#` 뒤에 `view`, `lang`, `surface`, `book`을 `&`로 이어 붙여 원하는 화면을 열 수 있다. `view=hand`는 기존 글씨와 손글씨 비교, `view=new`는 지난 손글씨만, `view=old`는 기존 글씨만 보여 준다. `surface=paper`는 그림을 빼고 글씨만 보여 준다.

## 글씨를 다듬는 방법

- `hangul.mjs`와 `latin.mjs`에 획의 중심선이 있다. `pen.mjs`가 획의 굵기와 끝 모양을 정한다. 그림 글씨는 굵은 획이 서로 닿지 않도록 일부 한글 자모의 위치를 따로 정했다.
- `books.mjs`와 `compose.mjs`는 지난 손글씨의 색, 펜, 크기, 줄바꿈을 정한다. `type/`에 한글 `<id>.webp`와 영어 `<id>_en.webp`가 들어간다.
- `storybook/editions.mjs`는 그림 글씨의 색과 조판을 맡는다. `storybook/marks.mjs`가 단어마다 장식을 그리고 `storybook/compose.mjs`가 글자와 조합한다. `illustrated/`에 한글 `<id>.svg`와 영어 `<id>_en.svg`가 들어간다.
- `placement.js`는 손글씨, `storybook/placement.js`는 그림 글씨의 표지 위치다. 첫 칸은 한국어, 둘째 칸은 영어다. 각 칸에는 4대 3 표지에서 `[가로 중심, 위 여백, 최대 너비, 최대 높이]`를 백분율로 적는다.
- 짙은 표지에 밝은 색 글씨를 쓰는 작품은 종이용 짙은 글씨를 `_paper`로 따로 둔다. 다른 작품은 두 화면에 같은 글씨를 쓴다.

## 다시 만들기

프로젝트 맨 위에서 실행한다. 그림 글씨를 내보내려면 Node.js, playwright-core와 Chrome이 필요하다. 손글씨를 내보낼 때에는 cwebp도 쓴다. 두 명령 모두 공개된 작품 목록과 제목의 띄어쓰기, 문장부호를 `tales/catalog.js`와 대조하고 각 글씨의 여백을 검사한다.

```sh
node tools/brand/titles/storybook/build.mjs
node tools/brand/titles/export.mjs
```

기존 손글씨의 벡터 파일까지 필요하면 `node tools/brand/titles/export.mjs assets/raw/titles/vectors --svg`로 별도 폴더에 내보낼 수 있다.

아래 명령은 비교 화면과 표지를 한 파일에 담는다. `assets/raw/titles/preview/illustrated/tale-titles.html` 파일 하나만 옮겨 오프라인에서 볼 수 있다.

```sh
node tools/brand/titles/offline.mjs assets/raw/titles/preview/illustrated
```
