# 이야기를 담은 글씨

한글 표지 여섯 권의 글자 구조에 이야기의 소재나 움직임을 담아 본 시안이다. 원래 삽화 위에서 [기존 표지와 지난 시안](index.html)을 비교할 수 있다. 출판용 제목과 앱의 파일은 변경하지 않았다.

| 책 | 글자가 되는 장면 | 작은 크기에서 살펴볼 곳 |
| --- | --- | --- |
| [아기 돼지 삼형제](index.html#book=three_pigs) | 짚지붕 모양의 ㅅ, 들보 모양의 ㅎ, 벽돌 굴뚝이 되는 ㅔ | ‘형’에서 ㅕ의 짧은 두 획과 지붕 사이가 열려 있어야 한다. [간결한 획](index.html#book=three_pigs&pigs=village)도 비교한다. |
| [구름 공장](index.html#book=kkultteok) | 구름의 폭신한 가장자리와 공장의 반듯한 굴뚝 | ‘름’의 가로획과 ‘장’의 ㅏ를 본다. |
| [인어공주](index.html#book=little_mermaid) | ‘인’의 ㄴ부터 ‘주’의 ㅜ를 타고 흐르는 물결과 지느러미 | 마지막 세로획이 꼬리까지 이어진다. |
| [완두콩 공주](index.html#book=princess_pea) | 둥근 ㅇ에 눌려 살짝 휘는 ‘콩’의 가로획 | 받침과 ㅋ에 틈이 남아 있어야 한다. |
| [라푼젤](index.html#book=rapunzel) | ㅏ의 세로획이 머리카락처럼 땋여 아래로 내려온다. | ㅏ의 짧은 가로획이 왼쪽 ㄹ과 구별된다. |
| [토끼와 거북이](index.html#book=rabbit) | ㄲ에서 솟은 귀와 ㅇ의 등껍질 | ‘북’의 ㅂ과 ‘이’의 ㅇ이 모두 열려 있어야 한다. |

## 파일과 수정 방법

- `letters/three_pigs-village.svg`, `letters/princess_pea.svg`, `letters/rabbit.svg`에 직접 그린 자모의 경로가 있다. 기본 서체를 불러오지 않는다.
- 〈아기 돼지 삼형제〉의 종이 질감 안, 〈구름 공장〉, 〈인어공주〉, 〈라푼젤〉은 새로 생성한 투명 종이 글씨를 검토한 뒤 WebP로 저장했다. 원본 PNG는 로컬 `assets/raw/titles/story-letters/originals/`에 있다. 웹 비교에 쓰는 파일은 `letters/`에 있다.
- `proofs.js`에서 책을 고르고 제목을 놓는다. 각 배열은 파일명과 표지 대비 가로 중심, 위쪽 시작점, 최대 너비, 최대 높이의 백분율이다. 비어 있는 투명 여백까지 포함한 값이다.
- 지난 제목은 `../collection/` 및 `../cover-study/`에서 읽는다. 기존 앱 제목은 `assets/thumbs/*_lt.webp`를 읽는다. 〈아기 돼지 삼형제〉처럼 전후 그림에 그려진 집이 있는 경우에는 삽화의 지붕과 글자 획 사이에 하늘이 조금 보이도록 놓는다.

## 확인과 출력

저장소 맨 위에서 실행한다. 오프라인 HTML만 묶을 때는 Node.js만 필요하다. 출력과 브라우저 검사는 Chrome 및 `playwright-core`를 사용한다.

```sh
DIR=tools/brand/titles/story-letters
node "$DIR/pack.cjs"
node "$DIR/print.cjs"
node "$DIR/check.cjs"
# WebKit이 설치된 경우
ENGINE=webkit node "$DIR/check.cjs"
```

결과는 `assets/raw/titles/story-letters/`에 저장한다. `letters.html`은 네트워크 없이 열 수 있다. `letter-pigs.jpg`는 첫 권의 두 안, `letter-type.jpg`는 제목만, `letter-covers.jpg`는 새 표지 모음이다. `letter-compare.pdf`는 세 쪽으로, 마지막 쪽에서 첫 권의 두 안을 확대해 볼 수 있다.
