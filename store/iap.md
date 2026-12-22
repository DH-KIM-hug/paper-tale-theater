# 인앱 구입 상품 (App Store Connect > 앱 > 수익화 > 인앱 구입)

2026-12-21 변경권 사용 규칙을 반영했습니다. 가격은 USD 기준으로 설정하고 한국 원화 금액은 스토어에서 확인하세요.

## 0. 이름 기능 2판에서 상품 뜻이 달라진 점 (먼저 읽기)
| 항목 | 옛 문구(2026-11-06 초안) | 지금 앱이 실제로 하는 일 |
|---|---|---|
| 4.99 전체 구매에 들어 있는 것 | "우리 아이 이름 1회" | **아이 이름 변경권 1장**. 별도로 사는 변경권과 사용 방법이 같다. 구름 공장에서는 아이 셋과 강아지의 이름, 아이들의 모습을 한 번에 정한다. |
| 1.99 소모성 상품 | "이름 바꾸기 1회 / One name change" | **창작 동화마다 이름과 모습을 한 번씩 기한 없이 바꾼다.** 같은 동화의 횟수를 다 쓰면 다음 변경권이 필요하다. 다른 동화의 남은 횟수에 한 번씩 더해진다. |
| 서버가 세는 것 | 사용 횟수 | 쓰지 않은 변경권 장수(`tickets`), 동화별 잔여 횟수(`remaining`), 마지막으로 확정한 녹음 ID(`changes`) |
예를 들어 첫 장으로 유니콘만 바꾸고 두 번째 장을 쓰면 유니콘은 1회, 다른 세 편은 각각 2회가 남는다.

## 0-1. 2026-11-24 사용자 결정 (가격 표시, 실패 문구, 두 상품 따로)
- 가격은 StoreKit `displayPrice` 그대로 보인다(한국: 모든 동화 열기 5,500원, 아이 이름 변경권 2,200원). 앱 안 달러 기본값($4.99, $1.99)은 없앴다. 가격을 못 받으면 단추는 이름만, 설명에 '가격 불러오는 중' / 'Loading price…'. 구매를 누르면 상품을 다시 불러 보고, 그래도 없으면 '지금은 스토어에서 상품을 불러오지 못했습니다.' 문구.
- 구매 실패는 이유별 문구(no-product, cancelled, pending, 그 밖은 '구매 복원'을 눌러 달라는 문구). 이름 변경권도 같다.
- 보호자 메뉴 > 이용권, 잠긴 동화의 '동화 열기, 구매' 칸 두 곳에서 '모든 동화 열기'와 '아이 이름 변경권'을 모두 산다(변경권 단추는 이름 서버가 켜졌을 때만).
- **최종(2026-11-24): '모든 동화 열기'에 든 이름 혜택은 아이 이름 변경권과 작동 원리가 똑같다.** 구매하면 서버가 그 계정에 변경권 1장을 넣는다(server/src/app.js `applyReceipt`, KV `bonus:<원 거래 해시>` 표시). 같은 원 거래(original transaction id)로는 한 번만: 복원, 재확인, 같은 애플 계정의 다른 기기, 연결 코드 합치기, 계정 삭제 뒤 새 계정에서도 다시 주지 않는다. 동화마다 첫 설정 무료(`first[]`)는 없앴다. 변경권 한 장으로 네 편을 원하는 때에 한 번씩 정할 수 있다. 화면 문구 '모든 동화와 앞으로 나올 동화가 열립니다. 아이 이름 변경권 1장 포함.' / 'Unlocks every tale, new ones too. Includes 1 Child Name Change Pass.' (같은 날 앞서 '첫 설정 포함'으로 되돌렸던 결정을 이것으로 바꿈.) App Store Connect 상품 설명 '아이이름 변경권 1회 포함'은 이 규칙과 맞으므로 그대로 둔다.
- 받기(2026-11-24, 푸시 알림 없음): 앱으로 돌아오거나 '우리 아이 이름'에 들어오면 이미 확정한 동화에서 받지 못한 줄을 추가 차감 없이 저절로 이어 받는다. 받는 동안 '다 받을 때까지 이 화면을 켜 두세요. 약 n분 걸립니다.' 안내와 화면 켜 두기(Wake Lock, 없으면 넘어감), 다 받으면 앱 안 토스트 '녹음이 다 됐습니다. 동화에서 들어 보세요.'와 효과음.
- 이용권 화면에서 두 상품은 줄과 설명을 따로 둔다. 하단의 '어른 확인을 한 번 더 합니다' 안내 문구는 뺐다.

## 1. 모든 동화 열기 (비소모성)

| 칸 | 값 |
|---|---|
| 참조 이름 (내부용) | Unlock All Tales |
| 제품 ID | `com.papertale.theater.unlockall` (코드: entitlements.js `PRODUCT_ID`, StorePlugin.swift, ios/App/Products.storekit) |
| 종류 | 비소모성 (Non-Consumable) |
| 가격 | USD 4.99 (가격 점 4.99) |
| 가족 공유 | **켜기 (2026-11-22 사용자 결정, App Store Connect 에서 켬 — 되돌릴 수 없음).** 11-13 '끄기' 결정을 바꿈. 가족 구성원은 각자 다른 원 거래 번호를 받아 서버의 영수증당 계정 5개 제한에 걸리지 않음(Apple 포럼 답변 기준, 샌드박스 가족 그룹으로 확인 권장). `Products.storekit` 도 `familyShareable: true` |
| 판매 가능 국가 | 앱과 같게 (사용자가 정함) |
| **홍보용 구입(Promoted IAP)** | 켜면 App Store 페이지에서 바로 살 수 있습니다. 켤지는 사용자 결정(기본값: 끔). Kids 앱이라 끔을 추천 |

표시 이름·설명 (언어별로 입력, 이름 30자·설명 45자 이내)

| 언어 | 표시 이름 | 글자 수 | 설명 | 글자 수 |
|---|---|---|---|---|
| 한국어 | 모든 동화 열기(아이 이름 변경권 1장 포함) | 25 | 앞으로 나올 동화까지 모두 열리고 아이 이름 변경권 1장을 받아요 | 36 |
| English (U.S.) | All tales + 1 name change pass | 30 | All tales, including future ones, plus 1 pass | 45 |

변경권은 원 거래마다 한 장만 지급합니다. 구매 복원 시 같은 거래로 변경권을 추가 지급하지 않습니다.

## 2. 아이 이름 변경권 (소모성)

2026-11-22 사용자 결정: 표시 이름을 '이름 다시 바꾸기 이용권 / Change Names Again Pass'에서 **'아이 이름 변경권 / Child Name Change Pass'** 로, 가격을 0.99에서 **1.99달러**로 바꿈(제품 ID 그대로). 이유: 한·영 4편 전체 생성 원가가 약 1.00달러(실측)로 0.99의 순수익(약 0.84)보다 큼.

| 칸 | 값 |
|---|---|
| 참조 이름 (내부용) | Child Name Change Pass |
| 제품 ID | `com.papertale.theater.rename` (코드: entitlements.js `RENAME_ID`, server/src/apple.js `RENAME_PRODUCT_ID`. 제품 ID 는 바꾸지 않음) |
| 종류 | 소모성 (Consumable) |
| 가격 | USD 1.99 (가격 점 1.99) |
| 구매 조건 | 누구나 보호자 메뉴의 ‘우리 아이 이름’에서 ‘변경권 구매’를 누를 수 있다. 남은 변경권이 있으면 ‘변경권 1장 쓰기’가 보인다. 변경권을 사도 전체 동화는 열리지 않는다. |
| 한 장으로 하는 일 | 구름 공장·나의 빨간 자동차·유니콘을 찾아서·사탕 마녀의 핼러윈에서 각각 1회씩 기한 없이 변경한다. ‘완성하기’로 확정할 때 해당 동화만 1회 줄어든다. 모습만 바꿔도 1회다. 미리 듣기와 같은 녹음 이어 받기는 횟수를 쓰지 않는다. |
| **홍보용 구입(Promoted IAP)** | **끄기**(결정). App Store 상품 페이지에서 바로 살 수 없게 둠 |
| 가족 공유 | 소모성은 불가 |

| 언어 | 표시 이름 | 글자 수 | 설명 | 글자 수 |
|---|---|---|---|---|
| 한국어 | 아이 이름 변경권 | 9 | 창작 동화마다 아이 이름과 모습을 한 번씩 바꿔요 | 27 |
| English (U.S.) | Child Name Change Pass | 22 | Change the name and look once per tale. | 39 |

앱에서는 ‘변경권’으로 줄여 표시하며 안내 글에는 ‘아이 이름 변경권’ 또는 ‘Child Name Change Pass’를 씁니다.

## 3. 심사용 스크린샷 (상품마다 1장 필수, 640×920 이상)
Apple은 상품마다 '앱 안에서 이 상품을 사는 화면'을 보려고 합니다. 광고용이 아니라 심사 확인용이라 아이 캐릭터 스티커·창작 동화가 안 보이게만 하면 됩니다. (이름 설정 화면은 창작 동화 썸네일이 카드에 보입니다. 심사용 캡처에서는 문제 없지만 스토어 공개 스크린샷에는 쓰지 않습니다.)

- **unlockall**: 홈 오른쪽 위 톱니를 1초 꾹 → 보호자 화면 → 이용권 칸의 '모든 동화 열기' 단추가 보이는 화면. 이 폴더에 `screenshots/raw/*_10_iap_unlock.png` (아이패드·아이폰, 한국어)를 넣어 두었습니다(자동 캡처, 모의 구매 화면 아님. 실제 결제 시트는 TestFlight Sandbox 에서 직접 찍는 것이 가장 확실).
- **rename** 보호자 메뉴 → 우리 아이 이름 → 어른 확인 후 ‘변경권 구매’가 보이는 화면을 사용합니다. 기존 `screenshots/raw/ipad_ko_11_iap_rename.png`와 `screenshots/raw/phone_ko_11_iap_rename.png`는 이전 버전 문구이므로 제출 전에 다시 캡처합니다.

## 4. 심사 메모 (상품 칸 'Review Notes' 에 붙임)
```
Unlock all tales is a one-time purchase. It is reached only through the parent area: hold the gear icon (top right of Home) for 1 second, open "Access", and tap the purchase button; a parental gate (a multiplication question, correct answer held for 1.5 seconds) appears first. Restore Purchases is next to it. No account or login is needed. The purchase also includes one Child Name Change Pass (granted once per original transaction by our server).
A Child Name Change Pass (consumable, $1.99) lets parents change the name and look once in each of the four original tales. Unused changes carry over and never expire. To change a tale again after its balance reaches zero, use another pass. Anyone can buy a pass from the grown-up menu > Child's name > Buy a pass. We count each transaction once and keep balances on the server account.
```
한국어: 일회성 전체 해제입니다. 홈 오른쪽 위 톱니를 1초 꾹 눌러 보호자 화면의 '이용권'에서 구매하며, 먼저 부모 확인(곱셈 문제 정답을 1.5초 꾹)이 나옵니다. 구매 복원이 옆에 있고 계정·로그인은 없습니다. 이 구매에는 아이 이름 변경권 1장이 들어 있습니다(서버가 원 거래마다 한 번 넣음). 아이 이름 변경권(1.99달러)은 모든 동화 열기를 사지 않아도 누구나 보호자 메뉴 '우리 아이 이름'(부모 확인 뒤)에서 살 수 있고, 한 장으로 네 편의 이름과 모습을 기한 없이 한 번씩 바꿉니다. 같은 동화의 횟수를 다 쓰면 새 변경권을 사용합니다. 서버는 거래 ID를 한 번만 받으며, 소모성은 복원이 안 되어 안 쓴 변경권은 서버 계정에 기록합니다.

## 5. Products.storekit과 App Store Connect 확인
`ios/App/Products.storekit`은 로컬 테스트용입니다. App Store Connect의 표시 이름과 설명은 위 두 표와 맞춥니다. 두 상품의 제품 ID와 가격은 그대로 유지합니다.

## 6. 사용자가 직접 할 것
- Paid Applications Agreement·은행·세금 작성(없으면 상품이 '승인 대기'에서 안 풀립니다).
- 두 상품을 만들고 각 언어 표시 이름·설명, 가격, 스크린샷 넣기. 상품 상태가 '제출 준비 완료'가 되어야 앱 버전에 붙일 수 있습니다.
- 소모성 상품은 구매 복원이 안 되므로 '안 쓴 이용권'은 서버 계정에 기록된다는 점을 심사 노트에 적어 두었습니다(review_notes.md).

## 새 창작 동화가 추가될 때 (2026-11-24 사용자 결정, 2026-11-22 안을 바꿈)
- 자격: '모든 동화 열기'를 산 사람, 그리고 아이 이름 변경권을 한 번이라도 산(또는 구매에 든 1장을 받은) 사람. 서버 계정 기록 `name.eligible`(변경권을 사거나 받으면 참, 옛 기록은 남은 장수나 거래 해시로 판별)과 구매 `owned` 로 본다.
- 혜택: **새로 추가된 창작 동화에만** 이름과 모습을 넣는 무료 설정 1번. 출시 네 편(구름 공장, 나의 빨간 자동차, 유니콘을 찾아서, 사탕 마녀의 핼러윈)을 다시 바꾸려면 변경권이 필요하다.
- 서버는 `LAUNCH_TALES`에 없는 새 창작 동화 중 `covered`에 없는 동화를 `GET /v1/name/quota`의 `newFree`로 보낸다. 무료로 확정하면 `kind: new`로 기록하고 `covered`에 넣는다. 변경권을 받거나 쓰면 그 시점에 출시된 동화가 모두 `covered`에 들어간다. 새 동화가 나온 뒤 처음 변경권을 받은 계정에는 그 동화의 무료 설정이 따로 생기지 않는다.
- 앱은 해당 동화에 ‘무료 1회’를 표시한다. 무료 설정도 같은 확정·이어 받기 절차를 쓴다. 자세한 요청 형식은 `docs/SYNC_API.md`를 따른다.
- 계정에는 동화별 횟수와 녹음 ID를 보관한다. 아이 이름·모습과 기기에서 만든 임의 키는 계정에 기록하지 않는다.
- 계정 없이 재설치한 경우(기기 연결 안 함)는 서버가 알 수 없으므로 의견 메일로 개별 처리.

## 이름 녹음 방식·재사용 (2026-11-22 사용자 결정·검토)
- 녹음은 **문장 전체를 다시 녹음**하는 지금 방식 유지. 이름 조각만 갈아끼우기(시험: 이름 조각 a는 대부분 실패, 이름 앞뒤 구 b는 간간이 성공)와 대본에서 이름 줄 줄이기는 하지 않는다.
- 동명이인 녹음 재사용(줄+이름+모습+언어 단위 보관, 이름은 해시, 계정과 연결 안 함, Cloudflare R2): **출시 뒤 업데이트 후보.** 하려면 처리방침·개인정보 라벨·심사 노트의 '서버는 이름을 저장하지 않음' 문구와 보호자 동의 문구를 함께 바꿔야 한다. 1.0은 저장 안 함 그대로.
