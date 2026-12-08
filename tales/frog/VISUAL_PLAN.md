# 황소와 개구리 — 시각 재기획 (화려한 연못·풀밭 + 라이트박스)

작성 2026-10-23. CLAUDE.md §7-5-1 적용. 배경·층 소품·라이트박스 배경만 다룬다. 개구리 가족·황소·오리·양·올챙이·기린 키재기 표·연잎 소품 그림, 대사·녹음·조작은 그대로.

작업표: `tools/app/gen/jobs_frog.json` 끝 11항목(배경 `frog_bg_*_v2` 3 + 라이트박스 `frog_lb_*` 2 + 소품 `frog_layer_*` 6). 출력 `assets/raw/restyle/frog/` → `post_tale.py frog`. 참고 그림 분석은 `tales/patjuk/VISUAL_PLAN.md` §0.

무대 ↔ 그림: `BGX` x −40~1040, y −22~583. 가로 % = (x + 40) / 1080, 세로 % = (y + 22) / 605.

## 1. 지금 문제와 새 구성

| 장면 | 지금 배경 | 문제 | 새 배경 | 유지(% 명시) | 더하는 층 | 앞·위 소품(가로 자리) | 카메라 |
|---|---|---|---|---|---|---|---|
| 1 풀밭 · 2 커다란 무언가 · 6 폴짝 대회(출발) | meadow | 풀·민들레·꽃 몇 송이, 가운데 비어 있음 | `frog_bg_meadow_v2` | 풀밭 바닥(62~100%) **가운데 25~75% 비움**(아기 개구리 y 490, 황소), 양옆 풀(0~25%, 75~100%), 언덕선 48%, 왼쪽 위 민들레 | 산 2겹, 먼 숲, 먼 꽃 띠, 큰 들꽃(데이지·미나리아재비·양귀비·초롱꽃·클로버), 현삼, 나비, 달팽이집·무당벌레(얼굴 없음), 이끼 돌 | `frog_layer_grass_front` x 30·y 590 / `frog_layer_wildflowers_mid` x 500·y 400(중간, 언덕선 아래) | 기존 |
| 2 커다란 무언가(황소 등장 순간) | meadow | — | `frog_lb_meadow_sun` **라이트박스** | v2 와 같은 자리 | 해 구멍(55~85%, 5~40%), 산 Pale Gold→Velvet Red, 양옆 풀·꽃 Deep Plum·Night Navy 실루엣, 바닥 Wheat | 같음 | 기존. 황소가 들어오는 순간 v2 → lb 크로스페이드, 황소가 멈추면 다시 v2 |
| 3 연못 · 5 연못가 · 6 폴짝 대회 | pond | 연잎 5장 + 물 한 장 + 갈대 | `frog_bg_pond_v2` | **연잎 5장 중심 x 19.4·34.5·49.7·64.9·80.2%, y 57%**(PADS.day 170~826, y 324), 수면선 44%, 양 아래 모서리 흙 둑 | 언덕 3겹, 물결 띠 3겹(Lagoon·Sky Blue·Sea Teal)+크림 물마루, 수련 2송이(연잎 옆), 잠자리, 붓꽃, 이끼 통나무, 오리집 기둥(동물 없음) | `frog_layer_reeds_front` x 30·y 590 / `frog_layer_lily_front` x 985·y 590 / `frog_layer_dragonfly` x 880·y 160(코드 flutter) | 기존(세로는 squeeze 카메라) |
| 4 키재기 | chart | 크림 벽 + 기린 표 | `frog_bg_chart_v2` | **기린(42~60%, 5~80%), 자 띠(49~52%)**, 바닥 윗선 80%(floor 486), 자 앞 띠(35~65%, 60~100%) 비움 | 아이보리 패널 2겹·금 몰딩, 벽 구름, 창, 꽃 덤불, 화분 해바라기, 물뿌리개, 튤립, 블록 탑, 새집 | `frog_layer_fern_front` x 30·y 590 | 기존 |
| 7 밤 연못 | pond_night | 남색 하늘·달·연잎 | `frog_lb_pond_night` **라이트박스** | **연잎 5장 중심 x 25.6·39.2·52.2·65.7·79.0%, y 54%**(PADS.night), 수면선 42%, 앞 모래 둑(70~100%) | 달 구멍(15~28%, 5~22%) Amber Glow, 반딧불 구멍 20개, 언덕 Lilac→Deep Plum, 물 Lagoon 어둡게+달빛 파문, 연잎 Pale Sage(물보다 밝게), 갈대 Night Navy | `frog_layer_reeds_front` x 30·y 590(코드 tint 어둡게) | 기존 |

## 2. 색지

- 연못(21색): Sky Paper `#A9D3F0`, Light Cream `#F3E9C8`, Sunny Yellow `#F2C94E`, Pale Sage `#BFD3B4`, Spring Green `#B5D36B`, Leaf Green `#8CBF5A`, Olive `#7A8F3C`, Pine Green `#3F6B4F`, Deep Teal `#1F5F5B`, Lagoon `#4FB3C9`, Sky Blue `#3E7CB1`, Sea Teal `#2A7A8C`, Powder Blue `#BFE0F2`, Bark Brown `#6B4A32`, Clay `#B8794F`, Stone Grey `#A9A39B`, Snow White `#F4F6FA`, Blossom Pink `#F2A7B5`, Plum Purple `#7B4F8C`, Kraft `#C9A574`, Moss `#6E8B3D`
- 풀밭(20색): 위 초록 5색 + Slate Blue `#5A6E8C`, Lavender Dusk `#8B7BB8`, Fern `#5E8C5A`, Pale Gold `#EBD08A`, Coral `#E36B5C`, Lilac `#B9A3D6`, Bean Red `#A93B32`, Kraft, Stone Grey, Moss
- 키재기(21색): Paper Cream, Ivory `#EFE3CC`, Pale Gold, Fawn `#C98B5A`, Cocoa, Sky Blue, Coral, Lilac, Bean Red, Lagoon 등
- 라이트박스 밤(12색): Amber Glow `#FFD27A`, Twilight Violet `#4A3F7A`, Lilac, Lavender Dusk, Deep Plum `#3B2A5C`, Night Navy `#141C3A`, Ink Dark `#1A1410`, Moonlight `#DDE6F2`, Lagoon, Sea Teal, Pale Sage, Wheat `#E4C877`
- 라이트박스 해(11색): Amber Glow, Honey `#F6B84B`, Dusk Orange `#F09A5B`, Pale Gold, Tangerine `#F28C28`, Rust `#B5552E`, Velvet Red `#8E2F3A`, Deep Plum, Night Navy, Ink Dark, Wheat

## 3. 라이트박스 장면 (2장)

1. **밤 연못** `frog_lb_pond_night` — lightbox_whale 처럼 달이 가장 밝은 구멍, 반딧불은 덤불 층의 작은 구멍. 연잎은 Pale Sage 로 물보다 밝아 개구리(원래 색)가 연잎 위에 또렷하다. 코드의 반딧불 점은 그대로 겹쳐도 됨.
2. **커다란 무언가** `frog_lb_meadow_sun` — 황소가 나타나는 큰 순간. 해 구멍 뒤 빛, 거인 풀·꽃이 실루엣. 황소·개구리는 원래 색. 크로스페이드로 잠깐(황소 등장 ~ 대사 한 줄)만 쓰고 v2 로 돌아온다.

소품 높이(무대 px, 시작값): 갈대 230, 앞 수련 140(폭 220), 풀 포기 100(폭 130), 잠자리 50(폭 65), 들꽃 띠 90(폭 ≈1000), 고사리 110(폭 150). 폴짝 대회(세로 카메라 따라감)에는 앞 소품 없음.

## 4. 새로 그릴 그림 (11장)

배경 3: `frog_bg_pond_v2`(← pond.png), `frog_bg_meadow_v2`(← meadow.png), `frog_bg_chart_v2`(← chart.png). 라이트박스 2: `frog_lb_pond_night`(← pond_night.png, pass 1), `frog_lb_meadow_sun`(pass 2 ← meadow_v2 + 원본). 소품 6: `frog_layer_reeds_front`, `lily_front`, `grass_front`, `dragonfly`(얼굴 없음), `wildflowers_mid`(가로 띠), `fern_front`.

받은 뒤 점검: ① 연잎 5장 중심이 낮·밤 각각 원본 ±1.5% 인지(개구리가 연잎 위에 서야 함 — 가장 중요) ② 기린·자 띠가 같은 자리인지 ③ 풀밭 가운데 25~75% 비었는지 ④ 라이트박스에 그라데이션·빛살 없음 ⑤ 잠자리·달팽이집·무당벌레에 얼굴 없음.

## 5. 코드 작업 (별도 큐)

- `frog.js` `ART` bg 키를 `_v2`/`_lb` 로, `EDGE` 색 재측정, `PADS` 는 그림이 같은 자리면 그대로. `pondBG`·`grassBG`·`chartBG` 에 소품 `put`, `flutter(dragonfly)`.
- 황소 등장 크로스페이드(2장), 밤 연못은 lb 로 교체.

## 6. 판단이 필요한 부분

1. **연잎 자리**: 생성이 연잎을 조금만 옮겨도 개구리가 물에 선다. 추천: 겹쳐 보고 ±1.5% 넘으면 재생성, 두 번 어긋나면 기존 연못 유지.
2. **황소 등장 라이트박스**: 잠깐 어두워졌다 돌아오는 연출이 3~4세에게 놀랄 수 있다. 추천: 크로스페이드 1.5초로 부드럽게, 효과음은 기존 쿵 소리만.

## 7. 확정 사항

- 인물·동물·소품 그림, 대사·녹음·조작은 바꾸지 않는다. 연잎·기린·바닥선은 원본과 같은 % 로 유지.
- 작업표 11항목은 `jobs_frog.json` 끝에 붙였고 기존 항목은 그대로.

## 8. 2026-12-08 세로 화면: 가로 좌표 그대로 + 부드러운 시점 이동

- 폰·아이패드 세로에서도 개구리 가족·황소·소품은 가로와 같은 자리·같은 크기에 둔다. 세로 전체 물러서기(키재기 .72~.74배, 날아다니기 .72배), 말하는 인물 확대(`T.director` 카메라, 1.7배까지), 누르기 전 카메라를 당기던 `T.fitTo`(최대 .5배)는 없앴다.
- 세로에서는 보이는 무대 폭(폰 약 500, 16:9 폰 약 630, 아이패드 약 780)만큼의 창을 장면 시작과 사건이 바뀔 때마다 0.4~1.6초에 옮긴다(`see`, 본보기 구두장이와 요정·여우와 두루미). 확대는 1(무대 끝에 걸릴 때만 1.02~1.08). 가로 화면은 그대로다.
- 배역 대사인데 말하는 인물이 70% 넘게 화면 밖이면 그쪽으로 옮긴다(`speakSee`). 대사 상자 얼굴은 그대로.

| 장면 | 시점 차례 (폭 500 기준) |
|---|---|
| 1 연못의 아침 | 엄마와 왼쪽 아기 둘 → 누를 아기마다(오른쪽 끝 아기는 엄마와) → '얘들아' 엄마 |
| 2 풀밭 | 아기 셋을 따라 폴짝(도착 자리) |
| 3 커다란 무언가 | 들여다보기 창(무대 가운데, 세로 창·배지 자리는 고르기 배치라 그대로) → 황소 전체 |
| 4 연못 | "괴물을 봤어요" 아기와 엄마 |
| 5 키재기 | 기린 자 → 짝마다 두 친구를 한 화면. 가로 자리(500±d)가 보이는 폭에 들면 그대로, 안 들면(폰 세로) 기린 다리 양옆(왼 친구 오른끝 458, 오른 친구 왼끝 612)에 붙여 세우고 넘치면 둘을 같은 비율로 줄인다(크기 관계 그대로). 예전 세로 배치는 기린 앞에 오리가 겹쳤다 |
| 6 연못가 부풀기 | 엄마와 점선 황소 머리 쪽(사용자 지시: 견주는 둘이 한 화면) → '양만큼 커졌다' 아기가 화면 밖이면 그 대사 동안 아기·엄마 → 다시 황소 머리·엄마 |
| 7·8 부들부들·날기 | 무대 가운데. 날아다니는 길만 보이는 폭 안으로 좁힌다(확대 1) |
| 9 폴짝 대회 | 말하는 황소 → 출발 자리 엄마 → 뛰어갈 연잎마다 → '황소도 따라' 황소 |
| 10 밤 연못 | 엄마·삼촌 → 노래 앞 소절 왼쪽(아기 둘·엄마), 뒤 소절 오른쪽(엄마·아기·삼촌) → 가운데 식구들 |

- 읽어 주기도 같은 자리. 'cam:wide' 는 세로에서 그 장면 주인공 쪽(`rWide`), 키재기 줄은 새로 선 동물을 따라 옆으로. 화면이 꺼져 있으면 기다리지 않고 바로 옮긴다.
- 2026-12-08 끝 교훈 낭독 줄 뺌(사용자: 교훈 줄 어색): 「개구리는 개구리대로, 황소는 황소대로 멋지답니다.」를 읽어 주기(한·영)에서 뺌. 끝 화면 msg(숨김)는 그대로.
