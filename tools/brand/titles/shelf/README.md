# 이야기를 담은 글씨

[한글 표지 38권](index.html)에서 표지를 누르면 기존 글씨와 새 글씨를 번갈아 볼 수 있다. ‘나란히’는 같은 삽화 위에 두 판을 놓는다. ‘책장 크기’는 아이패드 가로 책장의 200 × 150픽셀에 맞춘다. ‘글씨만’은 색이 옅은 제목에 어두운 바탕을 받친다. 책갈피를 누른 책은 이 브라우저에만 저장된다.

## 그림과 배치

- [아기 돼지 삼형제](index.html#book=three_pigs)는 여섯 권 시안에서 고른 첫 번째 종이 질감 안을 사용한다. ‘삼’의 지붕과 창문, ‘형’의 들보, ‘제’의 벽돌 굴뚝을 차례로 본다.
- [별주부전](index.html#book=byeoljubu)은 두 줄로 네 글자를 묶어 토끼 귀 오른쪽에 둔다. 두 ㅂ의 세로획과 받침이 구별되는지 본다.
- [미운 아기 오리](index.html#book=ugly_duckling)는 ‘오리’로 갈수록 획이 커진다. [사자와 생쥐](index.html#book=lion_mouse)는 ‘생쥐’를 작게 줄이고 꼬리가 이어질 자리를 둔다.
- [잠자는 숲속의 공주](index.html#book=sleeping_beauty)는 침대 곡선 오른쪽의 여백에 ‘공주’를 내린다. 나무 두 그루 밑에 ‘숲’의 ㅍ이 닫히는지 확인한다.

실제 파일은 [assets/thumbs/letters](../../../../assets/thumbs/letters)에 있다. 토끼와 거북이, 완두콩 공주는 직접 그린 SVG이고 다른 36권은 투명 WebP다. 앱은 기존 한글 `*_lt.webp`와 영어 `*_lt_en.webp`를 유지한다. 영어판과 등록 전인 책에는 기본 파일을 쓴다.

[engine/lettering.js](../../../../engine/lettering.js)의 `boxes`에 제목 가로 중심, 위쪽 시작점, 최대 너비, 최대 높이를 표지 크기 대비 백분율로 적는다. 위쪽에 투명 여백이 넓은 그림은 시작점이 음수일 수 있다. 홈 카드, 책 열기, 이 비교 화면은 같은 배치 값을 읽는다. 배너에서는 풍경 위로 획이 드러나게 가장자리 색을 고르고, 밝은 종이에 얹는 제목에는 필요한 경우에만 그림자를 준다.

새 제목을 넣을 때는 [books.js](books.js)의 순서와 제목을 공개 목록인 [tales/catalog.js](../../../../tales/catalog.js)에 맞춘다. 배치나 파일을 교체하면 관련 스크립트와 그림의 버전도 갱신한다. 앱용 동화 페이지는 `engine/book4.js`보다 먼저 `engine/lettering.js`를 읽는다.

## 검수와 출력

저장소 루트에서 실행한다. `pack.cjs`는 Node.js만 사용한다. 출력과 브라우저 검사는 `playwright-core`와 Chrome 또는 설치된 WebKit을 사용한다.

```sh
DIR=tools/brand/titles/shelf
node "$DIR/pack.cjs"
node "$DIR/print.cjs"
node "$DIR/check.cjs"
node "$DIR/check-app.cjs"
ENGINE=webkit node "$DIR/check.cjs"
ENGINE=webkit node "$DIR/check-app.cjs"
```

- `pack.cjs`는 목록, 배경, 기존 글씨, 새 글씨를 확인하고 단일 파일 `shelf.html`을 만든다. 다운로드해서 오프라인으로 열 수 있다.
- `print.cjs`는 같은 화면에서 `shelf.jpg`, `shelf-letters.jpg`, `shelf-compare.pdf`를 만든다. PDF에는 양쪽에 원래 720 × 540 크기의 표지를 두고 글자 설명을 텍스트로 넣는다.
- `check.cjs`는 여섯 가지 화면 크기에서 보기 전환과 확대, 획 잘림, 바로 가기, 책갈피, 오프라인 파일을 확인한다.
- `check-app.cjs`는 앱 두 언어의 책장과 책 열기, 배너, 시작 화면, 세로 화면 제목을 확인한다. `APP_ROOT`를 지정하면 이미 빌드한 `www` 폴더에서도 실행할 수 있다. `--home`은 홈과 표지 배치만 검사한다.

결과 폴더는 `assets/raw/titles/shelf/`다. 앱이나 비교 페이지를 여는 데 생성 원본은 필요하지 않다. [prompts.json](prompts.json)에 이번에 추가한 32권의 요청과 수정 내역을 모았다. 이 책들의 로컬 원본은 결과 폴더 아래 `originals/`, 초기 네 권의 PNG는 `assets/raw/titles/story-letters/originals/`, 초기 두 권의 SVG는 [앱용 파일](../../../../assets/thumbs/letters)이 원본이다.

원본을 보관한 환경에서 `node "$DIR/encode.cjs" three_pigs`로 지정한 책만 다시 내보낼 수 있다. 책 ID를 생략하면 전부 처리한다. 기본 출력은 결과 폴더 아래 `encoded/`이며 `--apply`가 있을 때만 앱 파일을 교체한다. WebP 변환에는 `cwebp`가 필요하다.
