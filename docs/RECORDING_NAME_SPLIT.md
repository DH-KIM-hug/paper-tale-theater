# 이름 나누기 녹음 방식

이름이 든 대사를 이름 조각과 고정 조각으로 나눠 녹음하고, 기기에서 이어 붙여 한 클립으로 재생하는 방식의 기록이다. 2026-11-22 사용자 확정(`tools/elevenlabs/name_split_spec.py` 머리말, 커밋 `373ad1282`). 이 문서는 실제 코드를 읽고 쓴 참고 문서이고, 확인하지 못한 것은 맨 끝 "확인하지 못한 것"에 따로 적었다.

이름 바꾸기 기능 전체의 계획과 과금은 `docs/NAME_CHANGE_PLAN.md`, `docs/NAME_SETUP_V2_PLAN.md`(맨 끝 확정 사항이 본문보다 우선)에 있다. 이 문서는 두 문서를 고치지 않고, 녹음 방식만 다룬다.

## 1. 한 줄 요약

- 이름이 든 줄을 `이름 조각`(이름과 조사)과 `고정 조각`(나머지 말)으로 나눠 같은 배역 목소리로 녹음한다.
- 고정 조각과 기본 이름을 합친 완성본은 앱 묶음에 미리 넣는다.
- 보호자가 아이 이름을 바꾸면 서버가 이름 조각만 새로 녹음하고(틀은 `server/src/name_lines.js`), 앱(`engine/names.js`)이 고정 조각과 이어 붙여 한 파일로 만든다.
- 이름 바꾸기 서버(Cloudflare Worker)는 다음 앱 빌드와 함께 배포하며, 배포는 매번 사용자 허락을 받고 한다. 이번 변경(2026-12-02)은 아직 서버에 올리지 않았다.

## 2. 용어

| 용어 | 뜻 |
|---|---|
| 이름 조각(N) | 이름이 든 조각. 이름을 바꿀 때 서버가 새로 녹음한다. 한 줄에 하나만 둔다 |
| 고정 조각(S) | 이름이 없는 조각. 한 번 녹음해 앱 묶음에 둔다 |
| 다른 배역 조각(K) | 같은 줄에서 다른 배역이 말하는 조각. 손대지 않고, 앞뒤 문맥으로만 쓴다 |
| 통째 줄(whole) | 줄 전체가 이름 조각 하나인 줄. 이음매가 없다 |
| 대명사 줄(pron) | 이름이 없고 영어 he/she 만 있는 줄. `name_split_spec.py` 의 판정 이름은 "두 벌만(이름 없음)"이다. 앱 묶음의 두 벌(원래 모습, 반대 모습)로 끝나고 서버가 녹음하지 않는다 |
| 자리 A, B, C, D | 이름을 바꿀 수 있는 자리. A, B, C 는 아이, D 는 강아지다. 동화마다 쓰는 자리가 다르다(유니콘 A, 사탕 마녀 A, 빨간 자동차 B, 구름 공장 A, B, C, D) |
| 모습 b, g | 주인공 모습. b 는 남자아이, g 는 여자아이. 원래 모습은 자리마다 정해져 있다 |
| 반대 벌 | 모습을 바꿨을 때 쓰는 영어 대명사 줄 녹음(`look/<자리><모습>/en/name/`) |

조각 문법(`name_split_spec.py`): `‖` 로 조각을 나누고, 앞에 `N:` 이 붙으면 이름 조각, `K:` 가 붙으면 다른 배역 조각, 아무것도 없으면 고정 조각이다.

나누는 원칙(`name_split_spec.py` 머리말): 시험한 유형(문장 앞, 감탄 뒤, 쉼표 뒤, 부름)만 이음매를 둘까지 두고, 나머지는 이음매 하나 이하로 하며, 그것도 어려우면 줄 통째로 녹음한다.

## 3. 전체 흐름

작업자 컴퓨터에서 한 번(앱을 만들 때):

1. `name_split_spec.py` 의 확정 문안으로 줄을 조각으로 나눈다.
2. 조각마다 ElevenLabs 로 녹음한다. 앞뒤 조각 글을 `previous_text`, `next_text` 로 함께 보내 말투를 맞춘다.
3. 받은 소리를 받아쓰기로 검사해 통과한 것을 고른다.
4. 조각 앞뒤 무음을 자르고, 이름 조각 음량을 고정 조각에 맞춘 뒤, 조각 사이 간격을 두고 이어 붙여 기본 이름 완성본을 만든다.
5. 고정 조각은 앱 묶음용 파일로, 완성본은 녹음 맵에 들어갈 파일로 저장한다.
6. 대본, 화면 글자, 녹음 맵을 새 문안과 새 파일 주소로 바꾼다.
7. 서버가 쓸 템플릿 파일(`server/src/name_lines.js`)을 다시 만든다.

보호자가 이름을 바꿀 때(앱 안):

1. 앱이 서버에 (동화, 줄, 이름)을 보낸다. 서버는 이름 조각의 보낼 글만 ElevenLabs 에 보내 녹음해 돌려준다.
2. 앱의 `assemble()` 이 고정 조각(앱 묶음의 `parts/`)과 받은 이름 조각을 한 파일로 합쳐 WAV 로 저장한다.
3. 녹음 맵의 열쇠(원문)는 그대로 두고 값(파일 주소)만 합친 파일로 바꾼다. 화면을 꺼도 끊기지 않게 한 클립으로 만든다.

이어 붙이는 규칙은 도구(`gen_name_split.py`)와 앱(`engine/names.js` `assemble()`)이 같다: 조각마다 앞뒤 무음 자르기(-45dB, 앞 15ms와 뒤 30ms 남김) 후 이름 조각만 고정 조각 평균 음량에 맞춤(최대 ±6dB), 6ms 페이드 인과 12ms 페이드 아웃, 조각 뒤 간격(`gap`), 이어 붙이기, 다듬기. 간격은 짧은 감탄(4자 이하의 `!`나 `?`로 끝나는 말)은 0.4초, 문장 끝은 0.36초, 쉼표 뒤는 이름 조각 0.16초와 고정 조각 0.22초, 문장 가운데는 0.05초다(`gap_after`).

## 4. 파일이 놓이는 곳

| 종류 | 경로 | 만드는 명령 |
|---|---|---|
| 고정 조각(다듬기 전) | `audio/el/<동화>/parts/<언어>_<해시12자>.mp3` (언어는 `ko`, `en`) | `build` |
| 기본 이름 완성본 한국어 | `audio/el/<동화>/name/<해시10자>.mp3` | `build` |
| 기본 이름 완성본 영어 | `audio/el/<동화>/en/name/<해시10자>.mp3` | `build` |
| 반대 모습 영어 대명사 완성본 | `audio/el/<동화>/look/<자리><모습>/en/name/<해시10자>.mp3` (예: `look/Ab/en/name/`) | `build` |
| 이름 없는 줄을 바꾼 새 클립(구름 공장 `삼남매` 를 `아이들` 로) | `audio/el/kkultteok/nar_<해시10자>.mp3` (`gen_tale.py` 와 같은 이름 규칙) | `build` |
| 다듬기 기록 | `audio/el/polished_name_split.json` | `build` |

- 고정 조각은 `/en/` 폴더 밖에 둔다. 앱 빌드가 `/en/` 아래 영어 녹음을 0.9배로 늘리는데 고정 조각은 그렇게 하지 않기 위해서다(`gen_name_split.py` 머리말).
- 완성본 이름의 해시는 조각마다 (고른 원본 파일 이름, 음량 조정값, 간격)을 적어 이은 글과 언어로 계산한 md5 앞 10자다(`build_cmd` 의 `h`). 다시 뽑기로 고른 원본이 바뀌면 파일 이름이 바뀐다.
- 다듬기 기록을 `audio/el/polished.json` 이 아니라 `audio/el/polished_name_split.json` 에 따로 적는 것은, `polish.py` 를 전체로 다시 돌릴 때 이 파일들이 다시 다듬어지지 않게 하기 위해서다(`polished.json` 은 다른 작업이 쓴다).

## 5. 명령

실행은 `~/.venvs/paper-tale/bin/python tools/elevenlabs/gen_name_split.py <명령>` 이고(받아쓰기에 `mlx_whisper`, 소리 처리에 `ffmpeg` 필요), 이어서 `python3 tools/elevenlabs/build_name_lines.py` 를 돌린다. 키(`~/.config/elevenlabs/key`)는 도구가 읽을 뿐 출력하거나 기록하지 않는다. 받은 날 녹음과 작업 기록은 저장소 밖 `~/.paper-tale/name_split`(환경 변수 `NAME_SPLIT_WORK` 로 바꿈)에 쌓인다.

| 명령 | 하는 일 | 쓰는 것과 만드는 것 | ElevenLabs 글자 차감 |
|---|---|---|---|
| `plan` | 할 일과 보낼 글자 수를 센다. 녹음하지 않는다. `-v` 를 붙이면 글이 바뀐 줄의 옛 글과 새 글을 보여 준다 | `name_split_spec.py`, `name_split_base.json` 을 읽는다. 아무것도 쓰지 않는다 | 없음 |
| `record` | 녹음 조각마다 ElevenLabs 에 보내 받고, 받아쓰기(`whisper-large-v3-turbo`)로 검사한다. 검사에 걸리면 같은 조각을 다시 뽑는다(처음 포함 최대 4번). 가장 나은 것을 골라 기록한다 | 받은 원본 `raw/<조각 해시>_<번호>.mp3`, 고름 기록 `sel.json`, 글자 수 기록 `cost_log.jsonl`(모두 저장소 밖) | 있음 |
| `build` | 고른 조각의 앞뒤 무음을 자르고, 이름 조각 음량을 맞추고, 간격을 두고 이어 붙여 기본 이름 완성본과 반대 벌 완성본을 만든다. 고정 조각을 `parts/` 에 저장한다. 구름 공장 `아이들` 줄을 클립으로 만든다 | `audio/el/<동화>/parts/`, `name/`, `en/name/`, `look/.../en/name/`, `audio/el/polished_name_split.json`, `tools/elevenlabs/name_split_manifest.json`, `tales/<동화>/name_parts.json` | 없음 |
| `verify` | 합친 완성본(기본 이름과 반대 벌)을 통째로 다시 받아써서 줄 글과 견준다. 조각 하나만 들을 때 못 잡는 이름과 이음매 문제를 찾는다 | `name_split_manifest.json` 을 읽고 `~/.paper-tale/name_split/verify.json` 에 쓴다 | 없음 |
| `apply` | 새 문안을 대본, 화면 글자, 녹음 맵에 반영한다(아래 5-1) | `tales/<동화>/` 아래 여러 파일을 고친다 | 없음 |
| `build_name_lines.py` | `name_split_manifest.json` 으로 서버 템플릿 `server/src/name_lines.js` 를 다시 만든다. `--check` 는 만들지 않고 요약만 보여 준다 | `server/src/name_lines.js`(맨 위에 `NAME_LINES_VERSION`) | 없음 |

권장 순서는 `plan`, `record`, `build`, `verify`, `apply`, `build_name_lines.py` 다. 새 이름 줄은 `apply` 가 `name_split: true` 표시를 대본에 붙이고, `gen_tale.py` 는 이 표시가 붙은 줄을 건너뛰어 맵의 현재 값을 그대로 둔다(그래서 `gen_tale.py` 를 다시 돌려도 이름 줄이 덮이지 않는다).

### 5-1. `apply` 가 고치는 곳

대상은 구름 공장, 빨간 자동차, 유니콘, 사탕 마녀 네 동화다(홈 문구 3줄은 `apply` 대상이 아니다).

1. 대본 4개(`voice_script_el.json`, `voice_script_en.json`, `read_script_el.json`, `read_script_en.json`): 줄의 `text`, 영어 `en`, `segs`, 그리고 `name_split` 표시.
2. 동화 코드 `<동화>.js` 의 화면 글자: 옛 글을 새 글로(따옴표로 둘러싼 문자열 그대로 바꿈).
3. 녹음 맵 4개(`narration_el.js`, `narration_el_en.js`, `read_narration_el.js`, `read_narration_el_en.js`): 열쇠를 새 글로, 값을 기본 이름 완성본 주소로, 영어는 `t` 도.
4. 반대 모습 맵 `narration_el_look_<자리><모습>.js`: 열쇠를 새 글로, 그 안의 이름 줄 조각 주소를 새 것으로.
5. 영어 대명사 반대 벌 맵 `narration_el_pron_<자리><모습>.js` 를 새로 만든다(`engine/names.js` 의 `PRON_CLIPS` 가 읽는다).

맵을 다시 만들면 `engine/names.js` 의 `MAPV`(반대 모습과 대명사 맵 캐시 버전)를 올린다(2026-12-02 에 `20261202nm` 으로 올림).

### 5-2. 환경 변수와 옵션

| 이름 | 뜻 |
|---|---|
| `NAME_SPLIT_WORK` | 받은 원본과 기록 폴더. 기본 `~/.paper-tale/name_split` |
| `NAME_SPLIT_MAX_CHARS` | 보낸 글자 수 상한. 기본 35000. 상한은 `cost_log.jsonl` 에 쌓인 글자를 모두 더한 값과 견주므로 지금까지 쓴 25,555자가 이미 들어 있다. 더 녹음하려면 올려야 한다 |
| `NAME_SPLIT_TAG_IN_TEXT` | 기본 1. 말투 태그를 보낼 글 안에 넣는다(0 이면 앞 문맥에 넣는다) |
| `record --redraw 해시,해시` | 줄 받아쓰기(`verify`)에서 걸린 조각만 새로 뽑는다 |
| `record --recheck` | 통과 못 한 채 끝난 조각을 현재 검사 규칙으로 다시 본다 |
| `record --only-ko-names` | 짧은 한국어 이름 조각만 다시 본다 |

## 6. 관련 파일 역할

| 파일 | 역할 |
|---|---|
| `tools/elevenlabs/name_split_spec.py` | 확정 문안. 동화별(`red_car`, `unicorn`, `kkultteok`, `witch_candy`, `home`) 줄 표로, 줄마다 (번호, 한국어 이음매 유형, 판정, 한국어 조각, 영어 이음매 유형, 판정, 영어 조각, 메모, 표시)가 있다. 표시 `J` 는 뜻이나 말맛이 조금 바뀐 줄(2줄), `T` 는 시험 전 유형이라 다음 시험에서 확인할 줄(19줄)이다. 2026-12-02 영어 문구 바꾼 메모도 여기 있다 |
| `tools/elevenlabs/name_split_base.json` | 나누기 전 템플릿(옛 `server/src/name_lines.js`). 줄마다 목소리, 모델, 설정, 말투 태그, 지금 클립 주소를 이어받는 원천. 줄 수 143(구름 공장 45, 빨간 자동차 23, 유니콘 38, 사탕 마녀 34, 홈 3) |
| `tools/elevenlabs/name_split_manifest.json` | `build` 가 만든 목록. 줄마다 조각, 간격, 고정 조각 주소, 기본 이름 완성본, 반대 벌 주소와 구름 공장 `아이들` 줄 10개. `apply` 와 `build_name_lines.py` 가 읽는다 |
| `tools/elevenlabs/look_pitch.json` | 반대 모습 아이 목소리 클립의 음 높이를 반음 단위로 올린 기록(128개). `pitch_look.py` 가 두 번 올리지 않으려고 쓴다. 이름 조각이 아니라 아이 본인 대사(이름 없음)의 반대 모습용이다. 같은 `look/` 폴더를 쓴다 |
| `audio/el/polished_name_split.json` | 이름 나누기 파일의 다듬기 기록(파일 경로와 크기, 338개) |
| `tales/<동화>/name_parts.json` | 그 동화의 고정 조각 주소 목록. 고정 조각은 서버 템플릿에만 적혀 있어 `tools/app/used_audio.mjs` 가 찾지 못하므로 앱 묶음 목록용으로 둔다. `build` 가 만든다 |
| `tales/<동화>/narration_el_pron_<자리><모습>.js` | 영어 대명사 반대 벌 녹음 맵. 모습만 바꿔도 서버 녹음이 없다. 있는 곳: 구름 공장 `Bg`, 빨간 자동차 `Bg`, 유니콘 `Ab`, 사탕 마녀 `Ab` |
| `tales/<동화>/narration_el_look_<자리><모습>.js` | 아이 본인 대사(이름 없음)의 반대 모습 녹음 맵(`gen_look.py`). 구름 공장 `Ab`, `Bg`, `Cg`, 빨간 자동차 `Bg`, 유니콘 `Ab`, 사탕 마녀 `Ab`. `apply` 가 이 맵의 이름 줄 열쇠도 고친다 |
| `server/src/name_lines.js` | 서버 템플릿(`build_name_lines.py` 가 만듦, 손으로 고치지 않음). 서버는 이 안의 이름 조각 보낼 글만 녹음한다 |
| `engine/names.js` | 앱 쪽. 서버 호출, 조각 합치기(`assemble()`), 맵 덮어쓰기, 반대 모습 그림과 녹음 고르기 |
| `tools/elevenlabs/gen_look.py`, `pitch_look.py` | 반대 모습 아이 본인 대사 녹음과 음 높이 올림 |

줄 종류(코드의 `kind`)는 세 가지다. `split` 은 고정 조각과 이름 조각을 이어 붙이는 줄, `whole` 은 줄 통째가 이름 조각인 줄, `pron` 은 이름 없는 영어 대명사 줄이다. 글이 그대로인 통째 줄과 대명사 줄은 지금 녹음이 곧 기본 이름 녹음이라 새로 만들지 않는다.

## 7. 지금 상태의 수치(2026-12-02 기준)

- `plan`: 줄 143, 조립 294, 녹음 조각 562개 17,261자, 구름 공장 `아이들` 줄 10개 219자. 언어별로 한국어 269개 6,829자, 영어 293개 10,432자.
- `build_name_lines.py --check`: 구름 공장 45줄(이름 조각 90), 빨간 자동차 23줄(41), 유니콘 38줄(73), 사탕 마녀 34줄(52), 홈 3줄(6). 서버 템플릿 버전은 `nl3-ba4bb30b83`.
- `~/.paper-tale/name_split/verify.json` 의 마지막 결과(2026-12-02 09:42): 완성본 270개 중 269개 통과, 1개 의심(구름 공장 4번 한국어, 유사도 0.812, 기준 0.85).
- `sel.json`: 조각 683개 모두 처리, 통과 680개, 통과 못 한 채 가장 나은 것을 쓴 것 3개.
- `cost_log.jsonl`: 2026-11-22 642번 22,178자, 11-24 4번 217자, 12-02 90번 3,160자(합계 736번 25,555자).

## 8. 2026-12-02 영어 문구를 바꾼 목록

영어를 아이 눈높이의 쉬운 말로 바꾼 줄이다. `name_split_spec.py` 의 메모 `2026-12-02 영어 쉬운 말(옛: ...)` 에서 옛 문장을 뽑고, 같은 줄의 영어 조각을 이어 새 문장으로 적었다(나의 빨간 자동차 6줄, 유니콘을 찾아서 18줄, 사탕 마녀의 핼러윈 18줄, 모두 42줄). 아이와 강아지 이름은 `{A}`, `{B}` 처럼 자리 기호로 바꿔 적었다. 새 영어는 `name_split_manifest.json` 에 기록된 원래 모습(유니콘과 사탕 마녀 여자아이, 빨간 자동차 남자아이) 기준 문장이다. 옛 영어 칸은 메모에 적힌 글 그대로다.

바꾼 방법: `name_split_spec.py` 의 영어 문안을 고치고, `name_split_base.json` 에서 이 줄들의 영어 녹음 설정(`enRec.settings`)을 C 설정(`stability 0.25 / similarity_boost 0.75 / style 0.7`)으로 바꾼 뒤 `record`, `build`, `apply`, `build_name_lines.py` 를 다시 돌렸다. 바뀐 영어 조각 42개가 `name_split_manifest.json` 에 C 설정으로 남아 있다.

| 동화 | 줄 | 옛 영어 | 새 영어 |
|---|---|---|---|
| 나의 빨간 자동차 | 2 | Munch munch at mealtime, snore snore at bedtime, {B} always held the red car tight. | Munch, munch at mealtime. Snore, snore at bedtime. {B} always held the red car tight. |
| 나의 빨간 자동차 | 4 | {B} was so busy playing that the red car slipped out, plop, onto the grass. | {B} was busy playing. Plop! The red car slipped onto the grass. |
| 나의 빨간 자동차 | 5 | The little red car, all alone, decided to go and find {B}. Off it went, brave and bold! | The little red car was all alone. It decided to find {B}. It drove off bravely! |
| 나의 빨간 자동차 | 11 | All right, all right! I've brought the sick friends to the hospital, so now let's go to {B}! | All right! I took the sick friends to the hospital. Now let's go to {B}! |
| 나의 빨간 자동차 | 18 | In his room were a blue block, a yellow duck, and a shiny, sparkly little red car. | His room had a blue block, a yellow duck, and a sparkly red car. |
| 나의 빨간 자동차 | 23 | {B} went away, and the red car was left all alone on the grass. | {B} went away. The red car was all alone on the grass. |
| 유니콘을 찾아서 | 1 | On a hill stands {A}, looking up at the sky. | {A} stands on a hill, looking up at the sky. |
| 유니콘을 찾아서 | 2 | {A} gently picked up a flower the wind had dropped and popped it into her basket. | {A} gently picked up a flower the wind dropped. She popped it into her basket. |
| 유니콘을 찾아서 | 8 | {A} trudged along, looking only at the ground. | {A} walked slowly, looking only at the ground. |
| 유니콘을 찾아서 | 11 | The next morning, {A} came back to the hill by her home with the unicorn. | The next morning, {A} came back to the hill by her home. The unicorn came with her. |
| 유니콘을 찾아서 | 12 | {A} gently tucked the red flower from her basket into the unicorn's mane. | {A} gently put the red flower in the unicorn's mane. |
| 유니콘을 찾아서 | 13 | {A} gently tucked the orange flower from her basket into the unicorn's mane. | {A} gently put the orange flower in the unicorn's mane. |
| 유니콘을 찾아서 | 14 | {A} gently tucked the yellow flower from her basket into the unicorn's mane. | {A} gently put the yellow flower in the unicorn's mane. |
| 유니콘을 찾아서 | 15 | {A} gently tucked the pink flower from her basket into the unicorn's mane. | {A} gently put the pink flower in the unicorn's mane. |
| 유니콘을 찾아서 | 16 | {A} gently tucked the purple flower from her basket into the unicorn's mane. | {A} gently put the purple flower in the unicorn's mane. |
| 유니콘을 찾아서 | 17 | {A} gently tucked the blue flower from her basket into the unicorn's mane. | {A} gently put the blue flower in the unicorn's mane. |
| 유니콘을 찾아서 | 18 | {A} gently tucked the white flower from her basket into the unicorn's mane. | {A} gently put the white flower in the unicorn's mane. |
| 유니콘을 찾아서 | 20 | Holding her kind heart close, {A} drifted off to sleep. | {A} held her kind heart close and slowly fell asleep. |
| 유니콘을 찾아서 | 22 | {A} picked up her snack basket and tiptoed lightly, step, step, up the hill. | {A} picked up her snack basket. She tiptoed up the hill, step, step. |
| 유니콘을 찾아서 | 23 | {A} climbed the hill and reached cloudland. | {A} climbed the hill and reached the cloud country. |
| 유니콘을 찾아서 | 27 | Gently, ever so carefully, {A} pulled out the thorns one by one. Pop, pop, pop! | {A} gently and carefully pulled out the thorns, one by one. Pop, pop, pop! |
| 유니콘을 찾아서 | 28 | After pulling out the thorns, {A} stayed beside the deer in the forest. | Even after the thorns were out, {A} stayed with the deer in the forest. |
| 유니콘을 찾아서 | 33 | After saying goodbye to the horse, {A} came out onto the road alone. | {A} said goodbye to the horse and came out onto the road alone. |
| 유니콘을 찾아서 | 34 | Her legs felt heavy, and her eyes kept drooping, blink, blink. | Her legs felt heavy, and her eyes kept closing, blink, blink. |
| 사탕 마녀의 핼러윈 | 1 | {A} and her friends scurried right into the candy shop. | {A} and her friends ran right into the candy shop. |
| 사탕 마녀의 핼러윈 | 7 | Poof! On {A}'s back, bat wings sprouted! | Poof! {A} grew bat wings! |
| 사탕 마녀의 핼러윈 | 9 | She rolled and rolled down the street and bonked into a pumpkin lantern! | She rolled and rolled, then bonked into a pumpkin lantern! |
| 사탕 마녀의 핼러윈 | 11 | Hop, hop, hop! She waved from up on the roof. | Hop, hop, hop! She waved from the roof. |
| 사탕 마녀의 핼러윈 | 13 | She circled in front of the moon with her bat friends. | She flew in circles by the moon with her bat friends. |
| 사탕 마녀의 핼러윈 | 14 | She went flat as a pancake... then poof! | She went flat... then poof! |
| 사탕 마녀의 핼러윈 | 17 | Thanks to {A}, we have candy galore! Let's mix again next year. | Thanks to {A}, we have lots of candy! Let's mix again next year. |
| 사탕 마녀의 핼러윈 | 18 | Poof! {A} turned into a round lime-green kiwi! | Poof! {A} turned into a round yellow-green kiwi! |
| 사탕 마녀의 핼러윈 | 22 | Poof! {A} turned into a teal frog! | Poof! {A} turned into a blue-green frog! |
| 사탕 마녀의 핼러윈 | 24 | {A} dropped baby dragon snot and the red fire truck into the cauldron. Drip, nee-naw nee-naw! | {A} dropped baby dragon snot and the red fire truck into the pot. Drip, nee-naw nee-naw! |
| 사탕 마녀의 핼러윈 | 25 | {A} dropped the chick toots and the rubber duck into the cauldron. Toot, quack! | {A} dropped the chick toots and the rubber duck into the pot. Toot, quack! |
| 사탕 마녀의 핼러윈 | 26 | {A} dropped the monster poo and the blue fish into the cauldron. Plop, splash! | {A} dropped the monster poo and the blue fish into the pot. Plop, splash! |
| 사탕 마녀의 핼러윈 | 27 | {A} dropped the green frog and the blue wave into the cauldron. Ribbit, splosh! | {A} dropped the green frog and the blue wave into the pot. Ribbit, slosh! |
| 사탕 마녀의 핼러윈 | 28 | {A} dropped baby dragon snot and the yellow pumpkin lantern into the cauldron. Drip, plop! | {A} dropped baby dragon snot and the yellow pumpkin lantern into the pot. Drip, plop! |
| 사탕 마녀의 핼러윈 | 29 | {A} dropped the ladybug and the blue fish into the cauldron. Bzzz, splash! | {A} dropped the ladybug and the blue fish into the pot. Bzzz, splash! |
| 사탕 마녀의 핼러윈 | 30 | {A} dropped the red fire truck and the green dinosaur into the cauldron. Nee-naw nee-naw, rawr! | {A} dropped the red fire truck and the green dinosaur into the pot. Nee-naw nee-naw, rawr! |
| 사탕 마녀의 핼러윈 | 31 | {A} dropped chick toots and the grilled green onion into the cauldron. Toot, sizzle! | {A} dropped chick toots and the grilled green onion into the pot. Toot, sizzle! |
| 사탕 마녀의 핼러윈 | 32 | {A} dropped the green dinosaur and the grilled green onion into the cauldron. Stomp, sizzle! | {A} dropped the green dinosaur and the grilled green onion into the pot. Stomp, sizzle! |

## 9. 저장소 밖 자료와 백업

다음은 git 에 없고 `~/.paper-tale/name_split` 에만 있다(2026-12-02 측정 합계 약 274MB). 컴퓨터가 바뀌거나 폴더가 지워지면 `record` 를 처음부터 다시 해야 하므로(글자 차감 발생) 따로 백업해 둔다.

| 이름 | 내용 | 크기 |
|---|---|---|
| `raw/` | 날 녹음(받은 원본 mp3, 다시 뽑기 포함) 1,472개 | 약 154MB |
| `tmp/` | 앞뒤 무음을 자른 wav(`build` 가 `raw/` 에서 다시 만든다) | 약 119MB |
| `sel.json` | 조각별 고른 원본, 검사 결과 | 약 200KB |
| `cost_log.jsonl` | 보낸 글자 수와 차감 기록 | 약 60KB |
| `parts_from.json` | 고정 조각 파일이 어느 원본에서 왔는지 | 약 25KB |
| `verify.json` | `verify` 의 마지막 결과 | 약 80KB |
| `record.log` | 2026-11-22 녹음 기록 | 약 17KB |

한 번에 지켜야 할 최소 묶음은 `raw/`, `sel.json`, `parts_from.json`, `cost_log.jsonl` 이다. `tmp/` 는 다시 만들 수 있다. 고정 조각과 완성본은 저장소(`audio/el/`)에 이미 들어 있어 앱을 만드는 데는 이 폴더가 필요 없고, 문안을 고치거나 다시 합칠 때 필요하다.

같은 위치의 `~/.paper-tale/backup/audio_oldname_20261122`(약 18MB)는 2026-11-22 이전 이름 녹음의 백업으로 보이지만 내용은 확인하지 못했다.

## 10. 쓰지 않게 된 옛 클립 118개

2026-12-02 재녹음으로 새 파일이 들어오면서 지금 어떤 맵, 템플릿, 묶음 목록도 가리키지 않게 된 옛 클립이 118개 있다. 지우지 않고 저장소에 남아 있다. 목록 파일은 임시 폴더에만 있어 이 문서에 경로를 적지 않는다. 내용 요약은 다음과 같다.

| 종류 | 빨간 자동차 | 유니콘 | 사탕 마녀 | 합계 |
|---|---|---|---|---|
| 고정 조각(`parts/`) | 7 | 33 | 15 | 55 |
| 영어 기본 이름 완성본(`en/name/`) | 5 | 17 | 14 | 36 |
| 반대 벌 영어 완성본(`look/*/en/name/`) | 1 | 12 | 5 | 18 |
| 이름 줄이 아닌 옛 영어 클립(`en/`) | 1 | 1 | 5 | 7 |
| 이름 줄이 아닌 옛 반대 모습 클립(`look/*/en/`) | 1 | 0 | 1 | 2 |
| 합계 | 15 | 63 | 40 | 118 |

한국어 쪽과 구름 공장에는 없다. 지울지는 사용자 결정으로 남아 있다. 지우기 전에 `tools/app/used_audio.mjs` 와 맵 파일에서 참조가 없는지 다시 확인한다.

## 11. 알려진 한계

- 유니콘 11번(`The next morning, ... came back to the hill by her home. The unicorn came with her.`)의 반대 모습(남자아이)에서 화면 글자가 `with his` 로 나온다. 소리는 `with him` 으로 맞다. 원인은 코드를 읽어 확인했다: 소리 쪽 조각 템플릿은 `{A_g:him/her}` 인데, 화면 템플릿 `tplEn` 은 원래 모습 문장("... with her")에서 다시 만들어 `her` 를 모두 소유격 `{A_g:his/her}` 로 바꾸기 때문이다(`server/src/name_lines.js`). 고치지 않았다.
- 빨간 자동차 2번의 `Munch, munch` 가 `Monk` 처럼 들릴 수 있다(사용자 확인).
- `verify` 마지막 결과에서 구름 공장 4번 한국어 완성본이 기준(0.85)에 못 미친 것(0.812)이 1개 있다. 이 줄은 2026-12-02 에 바뀐 줄이 아니다.
- 표시 `T` 줄 19개는 쉼표 뒤나 여럿처럼 시험 전 유형이라 이음매를 다음 시험에서 확인하기로 한 것이다(`name_split_spec.py` 머리말).
- 영어 받아쓰기는 한국 이름을 적지 못해(이름이 다른 낱말로 적힘) 이름이 든 영어 조각은 이름을 뺀 나머지 글이 다 들렸는지로만 검사한다.
- 서버 템플릿(`server/src/name_lines.js`)과 앱 맵이 새 문안으로 바뀌었지만 서버에는 아직 배포하지 않았다(커밋 `45da9c2ff` 메시지: 서버 배포는 따로, 다음 앱 빌드 때).

## 12. 서버 배포

- 서버는 Cloudflare Worker `paper-tale-sync` 이고 이름 바꾸기는 `/v1/name/*` 이다(`docs/NAME_CHANGE_PLAN.md`, `server/README.md`). 배포 명령은 `npx wrangler deploy`(`server/README.md` 5번)이고, `server/src/name_lines.js` 를 다시 만든 뒤에만 한다.
- 배포는 다음 앱 빌드(`build_www`, `cap copy ios`)와 함께 한다. 서버와 앱이 같은 템플릿 버전(`NAME_LINES_VERSION`)을 써야 하므로 따로 먼저 올리지 않는다. 매번 사용자 허락을 받고 한다. 이 문서를 쓰면서 배포를 하지 않았다.

## 확인하지 못한 것

- 서버에 지금 올라가 있는 `name_lines.js` 의 버전(서버에 접속하지 않았다).
- `~/.paper-tale/backup/audio_oldname_20261122` 의 정확한 내용.
- 옛 클립 118개를 지워도 되는지(`used_audio.mjs` 로 다시 확인하지 않았다).
- 사용자가 알려 준 날 녹음 합계(약 231MB)와 이 환경에서 잰 값(`raw/` 154MB, `tmp/` 119MB)의 차이 원인. 합쳐서 약 274MB 로 적었다.
