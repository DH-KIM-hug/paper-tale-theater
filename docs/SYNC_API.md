# 연결 서버 API (v1)

정책은 `docs/MONETIZATION.md`. 서버는 `server/`(Cloudflare Workers + KV). 앱(JS)과 서버가 이 문서의 규칙을 그대로 따른다. 개인을 식별하는 정보는 받지도 저장하지도 않는다. IP는 저장하지 않고, 속도 제한은 KV의 짧은 TTL 카운터로만 한다.

## 데이터 모델 (state)
모든 필드는 **합칠 때 충돌이 없는 방식**(합집합·최솟값)이라 기기 간 순서가 상관없다.

```json
{
  "firstRun": "2026-10-27",                    // YYYY-MM-DD(기기 날짜). 합치면 더 이른 날짜
  "earned": { "2026-10-27": "rabbit" },        // 종이별 획득 기록: 날짜 → 완주한 동화 id. 하루 1개. 합치면 날짜별 합집합(같은 날짜 충돌 시 id 사전순 앞의 것)
  "starUnlocked": ["goldilocks"],             // 종이별 5개로 연 동화 id. 합집합
  "stickers": ["rabbit", "patjuk"],           // 퍼즐 아래 조각: 놀이로 처음 끝까지 한 동화 id(읽어 주기 제외). 합집합
  "stickers2": ["rabbit"],                    // 퍼즐 위 조각: 아래 조각이 있는 동화를 놀이로 두 번째 끝까지 한 동화 id. 합집합
  "cast": ["rabbit.rab_x", "patjuk.tiger_stand"],  // 캐릭터 스티커: "<동화id>.<k>". 놀이 완주마다 그 동화 세트의 다음 한 장. 합집합
  "shiny": ["patjuk.tiger_stand"],             // 반짝 스티커: 별 하나(조각 5개)로 반짝이게 만든 cast 항목. 합집합 (2026-10-31)
  "waitUnlocked": ["hansel"],                  // 기다무로 연 동화 id(최대 2: 7일 뒤 1, 14일 뒤 1). 합집합 후 앞에서 2개만 유지
  "owned": false                               // 전체 구매. 영수증 검증으로만 true 가 된다. 한번 true 면 계속 true
}
```
- `cast` 항목은 `^[a-z0-9_]{1,40}\.[a-z0-9_]{1,40}$` (앞 = 동화 id, 뒤 = `tales/stickers.js` 의 k). 놀이 완주 때만 쌓인다(하루 제한 없음, 읽어 주기·자동 재생 제외). 옛 기록에 필드가 없어도 빈 목록으로 본다.
- 별 조각 잔액 = `Object.keys(earned).length - 5 * (starUnlocked.length + shiny.length)` (앱이 계산, 서버는 음수가 되는 상태를 거부하지 않고 그대로 합친다). `shiny` 는 `cast` 와 같은 모양, 상한 100.
- `stickers2` 는 `stickers` 와 같은 형식·합집합이다. 완주 횟수는 따로 세지 않고, 클라이언트가 '아래 조각이 이미 있으면 위 조각'으로 판정해 넣는다(2026-10-27). 옛 기록에 필드가 없어도 빈 목록으로 본다.
- `earned`·`stickers`·`stickers2` 는 **놀이 모드 완주**에서만 쌓인다. 읽어 주기(잠자리)와 자동 재생 완주는 넣지 않는다(2026-10-27 사용자 결정).
- `owned` 는 클라이언트가 PUT 으로 true 를 보내도 서버는 **무시**한다(영수증 엔드포인트만 올린다).
- 동화 id 는 `tales/catalog.js` 의 id. 서버는 `^[a-z0-9_]{1,40}$` 만 허용하고 필드별 개수 상한을 둔다(earned ≤ 400, starUnlocked ≤ 100, stickers ≤ 200, stickers2 ≤ 200, cast ≤ 400, shiny ≤ 100, waitUnlocked ≤ 2). 상한을 넘는 합집합은 사전순 앞에서 자른다.

## 인증
- 계정 = 무작위 `accountId`(UUID v4) + 무작위 `token`(32바이트 base64url). 서버는 token 의 SHA-256 해시만 저장한다.
- 이후 요청은 `Authorization: Bearer <accountId>.<token>`.

## 엔드포인트
공통: JSON, UTF-8, CORS 허용(Capacitor `capacitor://localhost`, `https://localhost`, 웹 공개 주소). 오류는 `{ "error": "코드" }` + HTTP 상태.

| 메서드·경로 | 인증 | 요청 | 응답 |
|---|---|---|---|
| `POST /v1/account` | 없음 | `{}` | 201 `{ accountId, token, state }` |
| `GET /v1/state` | 필요 | - | `{ state }` |
| `PUT /v1/state` | 필요 | `{ state }` (클라이언트의 로컬 state) | 서버 state 와 합친 `{ state }` |
| `POST /v1/link/create` | 필요 | `{}` | `{ code, expiresAt }` — 8자리 코드(혼동 문자 제외 `ABCDEFGHJKMNPQRSTUVWXYZ23456789`), 10분 유효, 1회용 |
| `POST /v1/link/redeem` | 필요(요청 기기의 현재 계정) | `{ code }` | `{ accountId, token, state }` — 코드를 만든 계정의 새 token. 요청 기기의 기존 계정 state 는 대상 계정에 합쳐지고 기존 계정은 삭제된다 |
| `POST /v1/receipt/apple` | 필요 | `{ signedTransaction }` (StoreKit 2 JWS) | `{ owned, state }` |
| `POST /v1/receipt/google` | 필요 | `{ purchaseToken, productId }` | `{ owned, state }` |
| ~~`POST /v1/coupon`~~ | — | — | 개발 실험용 쿠폰. **앱·서버 코드에서 제거됨(2026-11-13)**, 이제 404 `not_found`. 남은 일: 배포 + `wrangler secret delete COUPON_SHA256` |
| `DELETE /v1/account` | 필요 | - | 204 — 계정과 연결된 모든 기록 삭제 |
| `GET /v1/notices` | **없음** | - (머리말·본문 없음) | `{ notices: [{ id, date, title:{ko,en}, body:{ko,en} }] }` — 공지사항(2026-11-13). 아래 '공지사항' 절 |

오류 코드: `unauthorized`(401), `bad_request`(400), `code_invalid`(404, 없음·만료·이미 씀), `code_self`(409, 자기 계정의 코드), `rate_limited`(429), `receipt_invalid`(422), `server_error`(500).
- 코드 입력은 계정당 분당 5회, 코드 생성은 시간당 10회로 제한한다.
- 쿠폰: 앱·서버 코드에서 제거됨(2026-11-13, App Store 지침 3.1.1). 예전에 쿠폰으로 연 계정의 `ownedVia` 표시는 연결할 때 그대로 옮긴다.
- 상품 ID: `com.papertale.theater.unlockall` (애플·구글 동일).

## 공지사항 (2026-11-13)
- 원본은 저장소의 `server/notices.json` 한 파일(`{ "notices": [...] }`). 공지를 바꾸려면 이 파일을 고치고 서버를 다시 배포한다. KV 를 쓰지 않는다.
- 항목: `id`(`^[a-z0-9][a-z0-9_-]{0,63}$`, 읽음 표시의 열쇠라 한 번 정하면 바꾸지 않는다), `date`(`YYYY-MM-DD`), `title.ko/en`(120자 이하), `body.ko/en`(2000자 이하, 줄바꿈 `\n` = 문단). 한쪽 언어가 비면 앱은 다른 언어를 보인다.
- 서버(`server/src/notices.js` `cleanNotices`)는 모양이 틀린 항목을 빼고 날짜 최신순으로 최대 20개만 돌려준다. 인증 없음, 요청에서 아무것도 읽지 않고 아무것도 저장하지 않는다. `cache-control: public, max-age=600`. CORS 는 다른 경로와 같다.
- 앱(`home.js` 공지 절): 서버 주소(`Entitlements.API_BASE`)가 있을 때만 보호자 메뉴에 '공지사항' 줄을 보인다(웹 공개판은 없음). 보호자 메뉴를 열 때마다 머리말 없는 단순 GET 으로 받고(8초 제한), 받은 목록은 `localStorage notices_cache` 에 두어 인터넷이 없을 때 보인다. 읽은 공지 id 는 `notices_seen`. 안 읽은 공지가 있으면 보호자 메뉴의 '공지사항' 줄에만 작은 점(홈 톱니·아이 화면에는 없음). 공지 줄을 열면 맨 위 공지가 펼쳐져 읽음이 된다. 실패·빈 목록이면 '공지가 없어요'. 낭독하지 않는다.

## 영수증 검증
- 애플: `signedTransaction` JWS 의 x5c 인증서 체인을 Apple Root CA G3 까지 검증하고, `bundleId == com.papertale.theater`, `productId`, `revocationDate` 없음, `environment`(Production/Sandbox)를 확인한다. 서버 API 호출은 필요 없다(JWS 자체 검증).
- 구글: Google Play Developer API `purchases.products.get`(서비스 계정)으로 `purchaseState == 0` 확인 후 `acknowledge` 호출. 서비스 계정 키는 Worker 비밀값.
- 같은 영수증을 다른 계정이 쓰는 것은 허용한다(복원·연결 때문에). 한 영수증에 연결 가능한 계정 수 상한은 5.

## 앱 쪽 규칙
- 앱 모드에서 첫 실행 때 `POST /v1/account` 를 시도하고 실패하면 오프라인 모드로 계속한다(서버 없이도 모든 기능이 동작해야 한다). 이후 앱이 켜질 때와 종이별·잠금 해제가 일어날 때 `PUT /v1/state` 로 동기화한다(디바운스 5초, 실패는 조용히 재시도).
- 로컬 저장 키: `sync_account`(accountId, token), `sync_state`(state), `sync_dirty`.
- 서버 주소는 `engine/config` 대신 `entitlements.js` 의 `API_BASE` 한 곳. 빌드 시 바꿀 수 있게 한다.
- 연결 화면(코드 만들기·코드 입력)은 부모 확인 뒤에만 열린다.

## 이름 바꾸기 (2026-11-06, 기획 docs/NAME_CHANGE_PLAN.md · 2판 2026-11-07 docs/NAME_SETUP_V2_PLAN.md)
창작 동화의 아이·강아지 이름을 보호자가 바꾸면, 이름이 든 대사를 서버가 ElevenLabs 로 줄 하나씩 새로 녹음해 mp3 로 돌려준다.
**2026-11-22 이름 조각 + 고정 조각(사용자 확정):** 서버는 줄 전체가 아니라 **이름 조각**(카탈로그 `pieces[n]`, 예 '다현이랑')만 녹음한다. 앞뒤 조각 글은 ElevenLabs `previous_text`·`next_text` 문맥으로 보낸다(차감 없음, 나눈 줄은 말투 태그도 `previous_text` 맨 앞). 영어는 `language_code: en`. 고정 조각은 앱 묶음(`audio/el/<동화>/parts/`)에 있고 기기(engine/names.js `assemble`)가 한 파일로 합친다. 줄 통째가 이름 조각인 줄(`whole`, 예 구름 공장 '다현이는 성큼성큼, …' · 홈 스티커 이름)은 줄 전체를 문맥 없이. 이름 없는 영어 대명사 줄(`n: null`)은 he/she 두 벌을 앱 묶음에 미리 녹음했으므로 서버가 녹음하지 않는다(`line` 은 `bad_request`). 이름 기능의 한도는 조각 단위다. 계정에는 이름, 모습, 기기의 임의 키를 저장하지 않는다.

### 자리와 템플릿
- 자리 4개(네 편 공통): `A` 다현(여자아이), `B` 이현(남자아이), `C` 은우(막내), `D` 꿀떡(강아지, 원문 '꿀떡이' = 꿀떡 + 이). 영어 원래 이름 Dahyun·Ihyun·Eunwoo·Kkulddeok.
- **주인공 모습(look, 2판)**: 동화마다 따로 정하는 아이의 모습. `'b'` 남자아이 / `'g'` 여자아이. 요청에 `look: { A?, B?, C? }`(D 강아지는 모습 없음)로 보내고 서버는 저장하지 않는다. 빠진 자리는 원래 모습(`originalLook` = A `g`, B `b`, C `g`). `b`·`g` 가 아닌 값·다른 자리는 400 `look_invalid`.
- 템플릿 문법: `{A}` 이름 그대로, `{A:X/Y}` 끝 글자 받침이 있으면 이름+X·없으면 이름+Y(예 `{A:이가/가}` → 다현이가·서아가, `{D:아/야}` → 콩아·초코야), ㄹ 받침 + `으로/로` 는 '로', `{A_en}` 영어 이름. 한글이 아닌 끝 글자는 받침 없음. 빠진 자리는 원래 이름.
- 모습 문법(2판): `{A_g:he/she}` — 자리 A 의 모습으로 고른다(앞 = 남자아이 b, 뒤 = 여자아이 g). 영어 대명사용(`{A_g:his/her}`, `{A_g:himself/herself}`, 문장 앞은 `{A_g:He/She}`). 한국어 템플릿에는 성별 단어가 없어 쓰지 않는다. 호칭 `{A>B:형/오빠/누나/언니}`(A 가 B 를 부를 때, 값 순서 = A남·B남 / A여·B남 / A남·B여 / A여·B여)도 정의돼 있으나 지금 대사에는 없다.
- 함수: `engine/name_form.js`(앱, `window.NameForm`)와 `server/src/name_form.js`(서버) — `fill(tpl, names, look)`, `hasBatchim(name)`, `valid(name, lang)`, `validLook(look)`, `slotsIn(tpl)`(`_g`·호칭은 `A_g` 로 나온다), `ORIGINAL`, `ORIGINAL_LOOK`.
- 템플릿 원본: `server/src/name_lines.js` (`tools/elevenlabs/build_name_lines.py` 가 녹음 대본에서 만든다. 녹음 값은 지금 클립 이름(md5)과 대조해 확인한 것 그대로). 녹음을 다시 하면 다시 만들고 `version` 이 바뀐다.
- `names`: `{ A, B, C, D, A_en, B_en, C_en, D_en }` 중 아무거나. 한국어는 완성형 한글 1~4자, 영어는 영문자 1~12자. 빈 글·없는 자리는 원래 이름. 다른 키가 있으면 `bad_request`.

### 변경권과 동화별 사용 횟수 (2026-12-21)
- **변경권 한 장으로 창작 동화마다 한 번씩 기한 없이 변경한다.** 한 편의 횟수를 다 쓰면 새 변경권을 쓴다. 다른 동화의 남은 횟수에는 한 번씩 더한다. `witch_candy`와 홈 스티커의 이름은 한 번에 처리한다.
- 모든 동화 열기에는 원 거래당 변경권 한 장이 들어 있다. 별도 변경권(`com.papertale.theater.rename`, 소모성 1.99달러)도 누구나 살 수 있다. `tickets`는 아직 쓰지 않은 장수, `remaining`은 사용한 변경권에서 동화별로 남은 횟수다.
- 변경권을 쓰면 출시된 동화마다 1회를 더한다. 이미 횟수가 남아 있으면 같은 실행을 반환한다. 특정 동화를 다시 바꾸려고 `forTale`을 지정하면 그 동화에 남은 횟수가 있을 때만 기존 실행을 반환한다.
- ‘완성하기’로 확정하면 해당 동화만 1회를 쓴다. 모습만 바꿔도 같다. 새로 출시된 동화 중 `newFree`에 있는 동화는 무료 1회를 사용하고 `covered`에 추가한다. 변경권을 받거나 쓸 때 출시된 동화는 모두 `covered`에 들어간다.
- 기기는 확정 전에 24바이트 임의 키(`changeKey`, 소문자 16진수 48자)를 만들어 설정과 함께 기기에 저장한다. 서버는 키·동화·이름·모습으로 만든 녹음 ID만 `changes`에 남긴다. 같은 요청은 `resumed: true`로 이어 받는다. 재변경 시 `previous`는 해당 동화의 마지막 녹음 ID여야 한다.
- 중단된 녹음은 같은 기기에서 같은 설정으로 계속 받는다. 다른 동화를 변경하거나 새 변경권을 써도 유효하다. 같은 동화에서 다음 설정을 확정하면 이전 ID는 사용할 수 없다.
- 1.01부터 잔여 횟수는 `GET /v1/name/quota?perTale=1`로 확인한다. `activeRun`이 있으면 `expiresAt`은 `null`이다. 1.0 호환용으로 쿼리가 없는 요청에는 사용 가능한 변경권 또는 새 동화 설정에 한해 조회 시각에서 이틀 뒤의 날짜를 표시용으로 보낸다. 1.0의 화면은 날짜가 없으면 잠기며 서버는 날짜로 사용을 제한하지 않는다.
- 옛 변경권은 마지막 실행의 대상 동화마다 1회를 복원하고, 성공한 녹음 기록(`nl:`)이 남은 동화만 사용 완료로 옮긴다. 구판 앱은 첫 녹음 요청에서 차감한다. `first`는 예전 기록을 읽기 위한 항목이다.
- 확정한 설정의 녹음은 UTC 하루에 언어·조각별로 성공 2회까지 재시도할 수 있다. 미리 듣기는 계정당 하루 10회이며 동화별 잔여 횟수와 별도다. 서버 전체 하루 상한은 `NAME_DAILY_LINE_CAP`(기본 30000)이다. 변경권을 쓰는 날에 전체 동화 분량을 예약한다. 이월분은 해당 동화를 확정한 날에 예약하고, 이후 날짜의 이어 받기와 재시도는 조각 단위로 센다.

| 메서드·경로 | 조건 | 요청 | 응답 |
|---|---|---|---|
| `GET /v1/name/catalog` | 인증만(구매 불필요) | - | `{ version, slots: {A:{ko,en},B,C,D}, originalLook: {A:'g',B:'b',C:'b'}, tales: { <taleId>: { lines: [ { id, key, keyEn, tpl, en, tplEn, mode, seg, segEn, langs, g } ] } } }` |
| `GET /v1/name/quota?perTale=1` | 인증 | - | `{ owned, tickets, remaining: { [taleId]: count }, changes: { [taleId]: runId }, newFree, previewsLeftToday, activeRun, first, firstLeft: [] }` |
| `POST /v1/name/run` | 변경권 사용 | `{ ticket: true, perTale: true, forTale? }` | `{ runId, tales, kind: "ticket", expiresAt: null, resumed? }` (변경권 사용 ID) |
| `POST /v1/name/run` | 동화별 확정·이어 받기 | `{ tale, changeKey, previous, names, look? }` | `{ runId, tales, kind, expiresAt: null, resumed? }` (해당 동화 녹음 ID, 첫 확정은 `previous: null`) |
| `POST /v1/name/line` | 확정한 동화와 같은 설정 | `{ runId, changeKey, tale, id, lang, piece?, names, look? }` | 이름 조각 mp3. `piece`는 카탈로그의 `n` 또는 `nEn`과 같아야 한다. 생략하면 구판용 전체 줄을 받는다. |
| `POST /v1/name/line` | owned 또는 이용권(남음·실행 중) | `{ preview: true, tale, id, lang, names, look? }` | 미리 듣기 mp3 |
| `POST /v1/name/check` | 인증 | `{ names, look? }` | `{ ok, errors: { A: "banned"\|"invalid", look: "invalid", … } }` — 형식·금칙어(`server/src/banned_names.js`), 저장 없음 |
| `POST /v1/receipt/apple` | 인증 | 이용권 JWS | 이용권이면 `{ owned, state, quota }` — `owned` 는 계정의 실제 전체 구매 여부(이용권이 전체 구매를 열지 않는다) (같은 계정이 같은 거래를 다시 보내면 `duplicate: true` 로 횟수 그대로) |
| `POST /v1/receipt/google` | 인증 | `{ purchaseToken, productId: "com.papertale.theater.rename" }` | 같음(앱이 구매를 consume 한다) |

- 카탈로그 줄: `key` = 녹음 맵 열쇠(한국어 원문, `NARRATION_CLIPS[key]`·`NARRATION_CLIPS_EN[keyEn]`). `keyEn` 은 동화에서는 `key` 와 같고, `home`(스티커 이름 3줄)만 영어 글(`NARRATION_CLIPS_EN` 이 영어 글을 열쇠로 쓴다). `tpl`·`tplEn` 은 화면 글 템플릿, `en` 은 영어 원문.
- `mode`: `both`(놀이·읽어 주기 같은 클립) / `play` / `read` / `home`. 놀이와 읽어 주기에서 같은 열쇠가 다른 클립을 쓰는 줄은 없다(2026-11-06 확인).
- `seg`·`segEn`: 녹음 맵 값이 클립 배열(여러 배역이 이어 읽는 줄)이면 이름이 든 조각의 번호, 한 클립이면 `null`. 받은 mp3 는 그 번호 자리만 바꾼다(지금 구름 공장 5줄).
- `pieces`·`piecesEn`: 그 언어 녹음 조각 `[{k:'S', tpl, gap, url|urls{b,g}}, {k:'N', tpl, gap, slots, g}, {k:'K', tpl}]` (S 고정 조각 = 앱 묶음 주소, urls 는 영어 대명사가 든 조각의 모습별 벌, N 이름 조각, K 다른 배역 조각 = 문맥만). `gap` = 그 조각 뒤 쉼(초). `n`·`nEn` = 이름 조각 번호(없으면 null).
- `langs`: 서버가 이름 조각을 녹음하는 언어(2026-11-22부터 대명사만 있는 줄은 빈 목록). 영어에만 이름·대명사가 있는 줄이 있다(한국어 원문은 이름·성별 단어를 생략, `langs: ['en']`). 없는 언어로 `line` 을 부르면 `bad_request`.
- `g`(2판): 주인공 모습(look)에 따라 결과가 달라지는 자리 목록(예 `['A']`). 영어 `{A_g:…}` 대명사가 든 줄, 또는 모습별 목소리가 실제로 다른 줄. 비면 모습과 무관. 모습만 바뀐 앱은 `g` 가 있는 줄을 다시 받는다(실행 안에서만 만들 수 있다).
- 모습별 목소리(2판): 이름이 든 아이 대사(구름 공장 첫째 nuna=A·둘째 oppa=B·막내 agi=C 배역 줄)는 `look` 으로 그 아이의 모습에 맞는 목소리 id 로 만든다. 표는 `tools/elevenlabs/build_name_lines.py` 의 `LOOK_VOICE` 한 곳(지금은 모두 원래 목소리 — 목소리 id 를 정하면 표만 바꾸고 다시 만든다). 줄 데이터에는 `look: { slot, voices: { b, g } }` 로 들어가며, 앱에는 내보내지 않는다.
- 영어에서 영어 이름을 비우면 원래 녹음과 같은 발음 표기(예: 빨간 자동차의 `Ee-hyun`)로 만든다.
- 이용권 영수증: 누구나(2026-11-22 A안, 전에는 owned 가 아니면 403 `not_owned`). 거래 하나(애플 `transactionId`, 구글 `purchaseToken`)는 한 계정에 한 번만 인정하고, KV 에는 해시만 둔다(`rename:<sha256>`). 다른 계정이 같은 거래를 쓰면 `receipt_invalid`. 계정을 지워도 '쓴 거래' 표시는 남는다.
- 연결 코드로 계정을 합치면 `tickets`와 동화별 `remaining`을 각각 더하고, `covered`와 `first`는 합집합을 쓴다. 같은 동화에 녹음 ID가 둘이면 남는 계정의 설정을 유지한다.
- 오류: `not_owned`(403, 미구매 계정의 첫 설정·미리 듣기), `no_credit`(402, 해당 동화 잔여 횟수 또는 미사용 변경권 부족), `look_invalid`(400, look 값이 `b`·`g` 가 아님), `name_invalid`·`name_banned`(400), `run_invalid`(404 설정 또는 ID 불일치·범위 밖), `quota_exceeded`(429, 미리 듣기·줄 한도), `tts_failed`(502), `busy`(503). 이름 기능 요청 본문은 1KB 까지.
- ElevenLabs 호출: `POST https://api.elevenlabs.io/v1/text-to-speech/<voice>?output_format=mp3_44100_128&enable_logging=false`, 본문 `{ text, model_id, voice_settings }`(녹음 스크립트 gen_tale.py 와 같은 값). 요금제가 `enable_logging=false`(zero retention)를 거절하면 그 옵션만 빼고 다시 보낸다. 응답 헤더 `history-item-id` 가 있으면(= 요금제가 zero retention 을 못 받아 생성 기록이 남은 경우) 음성을 받자마자 `DELETE https://api.elevenlabs.io/v1/history/<id>` 로 그 기록을 지운다(`ctx.waitUntil` 로 응답을 늦추지 않음, 실패해도 요청은 성공, 로그에는 상태 코드만). 헤더가 없으면 아무것도 안 한다. 제공자 내부 보관까지 없어진다는 뜻은 아니다. 키는 Worker 비밀값 `ELEVENLABS_API_KEY`.
- 서버 녹음은 다듬기(polish.py: EQ·압축·-16 LUFS)를 거치지 않은 원본이다. 앱이 기기에서 맞춘다(기획 §5).
- 변경권을 사용하거나 동화를 확정하면 계정 기록을 갱신한다. 녹음 성공 횟수는 `nl:<runId>:<tale>:<id>:<lang>:<piece>:<UTC 날짜>`에 이틀간 둔다. 이 키가 사라져도 변경권과 동화별 잔여 횟수, 확정한 설정의 녹음 ID는 유지된다.
