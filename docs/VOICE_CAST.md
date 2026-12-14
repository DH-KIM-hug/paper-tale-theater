# 목소리 배역표

녹음을 누구 목소리로 했는지 동화별, 배역별로 모아 둔 참고 문서다. 표는 `tales/<동화>/voice_script_el.json` 38개를 스크립트로 읽어 만들었다(손으로 옮기지 않았다). 기준은 커밋 `45da9c2ff`(2026-12-02) 시점의 저장소다. 목소리를 바꾸거나 다시 녹음하면 이 표도 같은 방법으로 다시 만든다.

- 한국어와 영어는 같은 `voice_script_el.json` 의 목소리를 쓴다. 영어만 목소리를 바꾸는 `voices_en` 덮어쓰기는 코드(`tools/elevenlabs/gen_tale.py`)에 있지만, 지금은 38편 어디에도 쓰이지 않는다. 그래서 아래 표의 영어 목소리는 한국어와 모두 같다.
- 목소리 이름은 저장소에 적힌 곳(오디션 후보표, 고른 표, `gen_look.py`, `gen_splash.py`, 크리스마스 전날 밤 기획서, 각 동화 메모)에서만 가져왔다. 이름 기록이 없는 목소리는 id 앞 6자를 쓴다(예: `TC0Zp7`). 전체 id 는 맨 끝 부록 표에 있다.
- 모델은 271개 배역 모두 `eleven_v4` 다.

## 1. 목소리별 사용 요약

| 목소리 | id 앞 6자 | 동화 수 | 배역 수 |
|---|---|---|---|
| Lily | `pFZP5J` | 19 | 19 |
| Huelyn | `gnWujH` | 19 | 19 |
| (이름 기록 없음) | `qAZH0a` | 17 | 17 |
| Bella | `hpp4J3` | 16 | 16 |
| Annie | `Lb7qkO` | 14 | 14 |
| (이름 기록 없음) | `EkK5I9` | 13 | 13 |
| (이름 기록 없음) | `n7Wi4g` | 12 | 13 |
| (이름 기록 없음) | `piI8Kk` | 10 | 10 |
| Kurumin Cute | `UiDW9q` | 10 | 10 |
| Callum | `N2lVS1` | 10 | 10 |
| (이름 기록 없음) | `TC0Zp7` | 9 | 9 |
| Jessica | `cgSgsp` | 8 | 8 |
| Laura | `FGY2Wh` | 8 | 8 |
| (이름 기록 없음) | `c6SfcY` | 8 | 8 |
| Mithi | `MIl0Fl` | 7 | 7 |
| Hopsi | `ygoBNr` | 7 | 7 |
| Haemi | `ZjAPD4` | 6 | 6 |
| Peanut | `rBkiq5` | 6 | 6 |
| Bill | `pqHfZK` | 4 | 4 |
| (이름 기록 없음) | `a4Cnua` | 4 | 4 |
| (이름 기록 없음) | `tnSpp4` | 4 | 4 |
| Manbo | `ZZ4xhV` | 4 | 4 |
| (이름 기록 없음) | `qNkzaJ` | 3 | 4 |
| Eric | `cjVigY` | 3 | 4 |
| Deoksu | `IAETYM` | 3 | 3 |
| Matilda | `XrExE9` | 3 | 3 |
| Teddy | `XjGYkU` | 3 | 3 |
| (이름 기록 없음) | `vJ170f` | 3 | 3 |
| Sparkles | `tapn1Q` | 3 | 3 |
| Namchun | `5ON5Fn` | 3 | 3 |
| Typecast 클립(ElevenLabs 아님) | `tc` | 2 | 9 |
| (이름 기록 없음) | `cBOtnp` | 2 | 2 |
| (이름 기록 없음) | `F9mMsB` | 2 | 2 |
| (이름 기록 없음) | `NOpBln` | 2 | 2 |
| (이름 기록 없음) | `5l5f8i` | 2 | 2 |
| Daniel | `onwK4e` | 1 | 1 |
| (이름 기록 없음) | `ljo9gA` | 1 | 1 |
| (이름 기록 없음) | `oZLQ9k` | 1 | 1 |
| (이름 기록 없음) | `r1Kmys` | 1 | 1 |
| Priyanka Sogam (Late Night Radio) | `BpjGuf` | 1 | 1 |
| (이름 기록 없음) | `1SM7Gg` | 1 | 1 |
| Jessica Anne Bogart | `lxYfHS` | 1 | 1 |
| Hyuk Romantic Male Lead | `UK1eVl` | 1 | 1 |
| Chaemong | `DGDjWy` | 1 | 1 |
| Liam | `TX3LPa` | 1 | 1 |
| Austin | `4tLzQe` | 1 | 1 |
| Roger | `CwhRBW` | 1 | 1 |

이름 기록이 없는 목소리는 18개다.

## 2. 읽는 법과 규칙

### 2-1. 목소리와 설정이 정해지는 방법

`tools/elevenlabs/gen_tale.py` 는 한 동화마다 `voice_script_el.json` 을 읽고 아래처럼 합친다.

| 항목 | 규칙 |
|---|---|
| 목소리 | `V = {**voices, **voices_en}` (영어 녹음일 때만 `voices_en` 으로 덮는다). 값이 `tc` 인 배역은 ElevenLabs 가 아니라 기존 Typecast 클립을 그대로 쓴다 |
| 모델 | `models[배역]`, 없으면 `eleven_v3`. 지금은 모든 배역이 `eleven_v4` |
| 설정 | 기본 `stability 0.5 / similarity_boost 0.75 / style 0.3` 에 `settings[배역]` 을 덮는다. 표의 "안정성 / 유사도 / 스타일"은 덮은 뒤의 값이다 |
| 연기 지시 | `use_dir` 에 든 배역만 줄마다 붙은 연기 지시(`[cheerful, inviting]` 같은 태그)를 쓴다. 목록이 없으면 모든 배역이 쓴다. 표의 "연기 지시" 칸이 이것이다 |
| 합창 | `chorus` 줄은 이 도구가 만들지 않고 따로 겹쳐 만든 클립을 쓴다 |

### 2-2. 영어 C 설정

- 영어 C 설정은 `stability 0.25 / similarity_boost 0.75 / style 0.7` 이다. 2026-12-02 커밋(`45da9c2ff`)에서 영어 줄을 쉬운 말로 바꿔 다시 녹음한 클립(커밋 메시지 기준 1,086개)에 쓴 값이다.
- 이 값은 `gen_tale.py` 나 `voice_script_el.json` 에 들어 있지 않다. 녹음할 때 보내는 값으로만 쓰였고, 표의 설정 칸과 다르다. 이름 줄 조각은 예외로, `tools/elevenlabs/name_split_manifest.json` 의 조각별 `settings` 에 C 값이 적혀 있다(영어 조각 42개, 아래 이름 나누기 문서 참고).
- 같은 도구로 `--redo` 를 하면 표의 설정으로 다시 녹음되어 C 톤이 사라진다. C 톤을 이어 가려면 녹음할 때 설정을 직접 넘겨야 한다.

### 2-3. 파일명 해시

- 클립 파일명은 `audio/el/<동화>/(en/)<배역>_<해시10자>.mp3` 이고 해시는 `md5("<voice_id>|<모델>|<보낸 글>" + ("|" + settings JSON))[:10]` 이다. `settings JSON` 은 `json.dumps(settings[배역], sort_keys=True)` 이고, 보낸 글은 연기 지시 태그를 앞에 붙인 글이다.
- 해시에 들어가는 설정은 `voice_script_el.json` 의 `settings[배역]` 이다. 실제로 보낸 값이 아니다. 그래서 영어 C 설정으로 받은 파일도 이름은 표의 설정으로 계산한 해시다.
- 2026-12-01 에 소리를 바꾼 50개 파일은 옛 파일명을 그대로 두었다(사용자 확인). 그래서 파일명 해시로 소리를 만든 조건을 가려내는 검사를 하면 이 50개는 틀린 것으로 잘못 나온다. 이 50개의 목록은 저장소에서 확인하지 못했다.

## 3. 동화별 배역표

### 팥죽할멈과 호랑이 (`patjuk`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `halmi` | Typecast 클립 | Typecast 클립 | - | - | - |
| `tiger` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `bam` | Typecast 클립 | Typecast 클립 | - | - | - |
| `jara` | Typecast 클립 | Typecast 클립 | - | - | - |
| `ddong` | Typecast 클립 | Typecast 클립 | - | - | - |
| `songgot` | Typecast 클립 | Typecast 클립 | - | - | - |
| `jeolgu` | Typecast 클립 | Typecast 클립 | - | - | - |
| `myeongseok` | Typecast 클립 | Typecast 클립 | - | - | - |
| `jige` | Typecast 클립 | Typecast 클립 | - | - | - |

- Typecast 목소리 id 가 따로 적힌 배역: `halmi`

- `settings_later`: `halmi` 나중 설정 0.3 / 0.75 / 0.5

### 황소와 개구리 (`frog`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.25 / 0.75 / 0.7 | 사용 |
| `baby` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `babyb` | Mithi | Mithi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `babyc` | Hopsi | Hopsi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `ox` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |

### 토끼와 거북이 (`rabbit`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `rabbit` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `turtle` | `cBOtnp` | `cBOtnp` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `duck` | Jessica | Jessica | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `cow` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `pig` | Deoksu | Deoksu | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `dog` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `sheep` | Haemi | Haemi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 해와 달이 된 오누이 (`sunmoon`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `rich` | Matilda | Matilda | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `tiger` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `boy` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `girl` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 해와 바람 (`sun_wind`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `sun` | Lily | Lily | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `wind` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `man` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 커다란 순무 (`turnip`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `grandpa` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `grandma` | Huelyn | Huelyn | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `girl` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `dog` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `cat` | Hopsi | Hopsi | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `mouse` | Teddy | Teddy | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 사자와 생쥐 (`lion_mouse`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `lion` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `mouse` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 여우와 두루미 (`fox_crane`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `fox` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `crane` | Haemi | Haemi | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `duck` | Bill | Bill | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `butterfly` | Mithi | Mithi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 골디락스와 곰 세 마리 (`goldilocks`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `goldi` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `dad` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `baby` | Mithi | Mithi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `bowl` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 브레멘 음악대 (`bremen`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `donkey` | `qNkzaJ` | `qNkzaJ` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `dog` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `cat` | Laura | Laura | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `rooster` | Jessica | Jessica | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `miller` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `robber` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `boss` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 개미와 베짱이 (`ant_grasshopper`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `hop` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `ant` | Bella | Bella | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `baby` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `ants` | Peanut | Peanut | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `card` | Teddy | Teddy | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 미운 아기 오리 (`ugly_duckling`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `hero` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `rooster` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `ducks` | Laura | Laura | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `geese` | Peanut | Peanut | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `farmer` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `cat` | Matilda | Matilda | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `hen` | Jessica | Jessica | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `swan` | Annie | Annie | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `card` | `a4Cnua` | `a4Cnua` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 아기 돼지 삼형제 (`three_pigs`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `piga` | Hopsi | Hopsi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `pigb` | Peanut | Peanut | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `pigc` | Mithi | Mithi | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `wolf` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 늑대와 일곱 마리 아기 염소 (`wolf_goats`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `kid` | Annie | Annie | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `wolf` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 콩쥐 팥쥐 (`kongjwi`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `kong` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `pat` | Laura | Laura | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `step` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `toad` | Bill | Bill | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `ox` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `fairy` | Lily | Lily | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `won` | Daniel | Daniel | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `sparrow` | Jessica | Jessica | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 구름 공장 (`kkultteok`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 안 씀 |
| `nuna` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `oppa` | Hopsi | Hopsi | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `agi` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `dark` | Mithi | Mithi | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `dog` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 헨젤과 그레텔 (`hansel`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `hans` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `gret` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `father` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `witch` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `duck` | Teddy | Teddy | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `bird` | Jessica | Jessica | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `step` | Lily | Lily | eleven_v4 | 0.4 / 0.75 / 0.3 | 사용 |

### 신데렐라 (`cinderella`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | `F9mMsB` | `F9mMsB` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `cind` | `tnSpp4` | `tnSpp4` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `step` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.3 / 0.75 / 0.55 | 사용 |
| `sisa` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.3 / 0.75 / 0.6 | 사용 |
| `sisb` | `vJ170f` | `vJ170f` | eleven_v4 | 0.3 / 0.75 / 0.6 | 사용 |
| `fairy` | Haemi | Haemi | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `prince` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |

### 흥부와 놀부 (`heungbu`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `heung` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `nol` | Manbo | Manbo | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `nwife` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `dok` | Callum | Callum | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 빨간 모자 (`red_hood`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `hood` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |
| `wolf` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `granny` | Huelyn | Huelyn | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `mama` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `hunter` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |

### 은혜 갚은 까치 (`magpie`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `sch` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `snake` | Matilda | Matilda | eleven_v4 | 0.6 / 0.75 / 0.3 | 사용 |
| `mom` | Bella | Bella | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dad` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `chick` | Peanut | Peanut | eleven_v4 | 0.35 / 0.75 / 0.45 | 사용 |

### 요술 항아리 (`magic_jar`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `farmer` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `wife` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `rich` | Manbo | Manbo | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |
| `father` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.3 / 0.75 / 0.5 | 사용 |

### 별주부전 (`byeoljubu`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `rabbit` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `jara` | `ljo9gA` | `ljo9gA` | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `king` | Typecast 클립 | Typecast 클립 | - | - | - |
| `octo` | Deoksu | Deoksu | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `doctor` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `crab` | Manbo | Manbo | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `gull` | Jessica | Jessica | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `squirrel` | `oZLQ9k` | `oZLQ9k` | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `boar` | Callum | Callum | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `sage` | `NOpBln` | `NOpBln` | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |

- Typecast 목소리 id 가 따로 적힌 배역: `king`

### 백설공주 (`snow_white`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `snow` | `r1Kmys` | `r1Kmys` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `queen` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.3 / 0.75 / 0.55 | 사용 |
| `mirror` | Bella | Bella | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `hunter` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `granny` | Huelyn | Huelyn | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `prince` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `dwarfa` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarfb` | `qNkzaJ` | `qNkzaJ` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarfc` | Callum | Callum | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarfd` | Bill | Bill | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarfe` | Manbo | Manbo | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarff` | Hopsi | Hopsi | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `dwarfg` | Peanut | Peanut | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |

### 인어공주 (`little_mermaid`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `mer` | `tnSpp4` | `tnSpp4` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `granny` | Huelyn | Huelyn | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `prince` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.4 | 사용 |
| `witch` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `lady` | Haemi | Haemi | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `sisa` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `sisb` | `vJ170f` | `vJ170f` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `sisc` | Laura | Laura | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `sisd` | Bella | Bella | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |
| `sise` | `F9mMsB` | `F9mMsB` | eleven_v4 | 0.35 / 0.75 / 0.5 | 사용 |

- 합창 줄 3개(`chorus`)는 따로 겹쳐 만든다

- 말하지 않는 배역: 7-10: mer 는 말하지 않는다. 7번 왕자의 물음에는 화면에 "…" pop 만 뜬다. 인어공주의 마음은 nar 줄이 대신 말한다.

### 미녀와 야수 (`beauty_beast`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `belle` | `tnSpp4` | `tnSpp4` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `beast` | `qNkzaJ` | `qNkzaJ` | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `father` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `sisa` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.3 / 0.75 / 0.6 | 사용 |
| `sisb` | Laura | Laura | eleven_v4 | 0.3 / 0.75 / 0.6 | 사용 |
| `prince` | `qNkzaJ` | `qNkzaJ` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |

### 나의 빨간 자동차 (`red_car`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `child` | Bholu(`5krdMT`, 한국어만, 2026-12-14 사용자 결정, 녹음 직후 음 높이 -2반음 낮춤: voice_script_el.json 의 `pitch.child`, gen_tale.py 가 적용) | Bholu(`voices_en`, 2026-12-14 사용자 결정, 한국어와 같은 -2반음: `pitch_en.child`) | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `red` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `police` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `fire` | Bella | Bella | eleven_v4 | 0.4 / 0.75 / 0.45 | 사용 |
| `amb` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `tow` | `EkK5I9` | `EkK5I9` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |

- 합창 줄 1개(`chorus`)는 따로 겹쳐 만든다

### 유니콘을 찾아서 (`unicorn`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `kid` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `sheep` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `deer` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `horse` | `a4Cnua` | `a4Cnua` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `uni` | Priyanka Sogam (Late Night Radio) | Priyanka Sogam (Late Night Radio) | eleven_v4 | 0.6 / 0.75 / 0.25 | 사용 |

### 사탕 마녀의 핼러윈 (`witch_candy`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `kid` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `witch` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `cat` | Hopsi | Hopsi | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `rabbit` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `bear` | Peanut | Peanut | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `fox` | Mithi | Mithi | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |

- 합창 줄 8개(`chorus`)는 따로 겹쳐 만든다

### 빨간 암탉 (`red_hen`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `hen` | `5l5f8i` | `5l5f8i` | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `chick` | Mithi | Mithi | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `cat` | Jessica | Jessica | eleven_v4 | 0.5 / 0.75 / 0.4 | 사용 |
| `dog` | `n7Wi4g` | `n7Wi4g` | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `pig` | Deoksu | Deoksu | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |

- 합창 줄 5개(`chorus`)는 따로 겹쳐 만든다

### 완두콩 공주 (`princess_pea`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `pea` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `prince` | `a4Cnua` | `a4Cnua` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `queen` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `king` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |

### 라푼젤 (`rapunzel`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `rap` | `5l5f8i` | `5l5f8i` | eleven_v4 | 0.4 / 0.75 / 0.5 | 사용 |
| `gothel` | `TC0Zp7` | `TC0Zp7` | eleven_v4 | 0.55 / 0.75 / 0.4 | 사용 |
| `father` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `mother` | Bella | Bella | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `prince` | `a4Cnua` | `a4Cnua` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |

### 개구리 왕자 (`frog_prince`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `prin` | Kurumin Cute | Kurumin Cute | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `frog` | `1SM7Gg` | `1SM7Gg` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `king` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `prince` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |

### 잠자는 숲속의 공주 (`sleeping_beauty`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `king` | `qAZH0a` | `qAZH0a` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `queen` | Bella | Bella | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `princess` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `fred` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `forange` | `vJ170f` | `vJ170f` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `fyellow` | Laura | Laura | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `fgreen` | Jessica | Jessica | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `fblue` | `piI8Kk` | `piI8Kk` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `fpurple` | `cBOtnp` | `cBOtnp` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `young` | `tnSpp4` | `tnSpp4` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `old` | Haemi | Haemi | eleven_v4 | 0.45 / 0.75 / 0.35 | 사용 |
| `granny` | Jessica Anne Bogart | Jessica Anne Bogart | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `prince` | `c6SfcY` | `c6SfcY` | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `grandpa` | `NOpBln` | `NOpBln` | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |

### 호두까기 인형 (`nutcracker`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Huelyn | Huelyn | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `clara` | Annie | Annie | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `fritz` | Sparkles | Sparkles | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `godfather` | Namchun | Namchun | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `doll` | Eric | Eric | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `prince` | Eric | Eric | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `king` | Callum | Callum | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |
| `fairy` | Lily | Lily | eleven_v4 | 0.5 / 0.75 / 0.3 | 사용 |

### 크리스마스 전날 밤 (`night_before`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Hyuk Romantic Male Lead | Hyuk Romantic Male Lead | eleven_v4 | 0.5 / 0.75 / 0.35 | 사용 |
| `santa` | Bill | Bill | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |

### 진저브레드맨 (`gingerbread`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Annie | Annie | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `man` | Sparkles | Sparkles | eleven_v4 | 0.4 / 0.75 / 0.55 | 사용 |
| `granny` | Huelyn | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `grandpa` | Namchun | Namchun | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `thresha` | Eric | Eric | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `threshb` | Laura | Laura | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `mowa` | Chaemong | Chaemong | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `mowb` | Liam | Liam | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `cow` | Haemi | Haemi | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `pig` | Austin | Austin | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `fox` | Callum | Callum | eleven_v4 | 0.5 / 0.75 / 0.4 | 사용 |

- 합창 줄 2개(`chorus`)는 따로 겹쳐 만든다

### 구두장이와 요정 (`elves_shoemaker`)

| 배역 | 한국어 목소리 | 영어 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 연기 지시 |
|---|---|---|---|---|---|
| `nar` | Lily | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `shoe` | Namchun | Namchun | eleven_v4 | 0.45 / 0.75 / 0.4 | 사용 |
| `wife` | Bella | Bella | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `elfa` | Sparkles | Sparkles | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `elfb` | Annie | Annie | eleven_v4 | 0.35 / 0.75 / 0.55 | 사용 |
| `custa` | Eric | Eric | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `custb` | Laura | Laura | eleven_v4 | 0.45 / 0.75 / 0.45 | 사용 |
| `custc` | Roger | Roger | eleven_v4 | 0.5 / 0.75 / 0.4 | 사용 |

- 합창 줄 2개(`chorus`)는 따로 겹쳐 만든다

## 4. 반대 모습 아이 목소리

주인공 모습을 반대로 바꿨을 때 아이 본인 대사에 쓰는 목소리다. `tools/elevenlabs/gen_look.py` 의 `JOBS` 에 정해져 있고, 같은 모델과 같은 `settings` 로 목소리만 바꿔 `audio/el/<동화>/look/<자리><모습>/` 에 둔다. `<자리>` 는 아이 자리 A, B, C 이고 `<모습>` 은 `b`(남자아이), `g`(여자아이)다.

| 동화 | 자리와 모습 | 배역 | 원래 목소리 | 반대 모습 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 음 높이 올림 |
|---|---|---|---|---|---|---|---|
| 나의 빨간 자동차 | `Bg` | `child` | Hopsi | Kurumin Cute (`UiDW9q`) | eleven_v4 | 0.45 / 0.75 / 0.4 | 없음 |
| 유니콘을 찾아서 | `Ab` | `kid` | Kurumin Cute | Teddy (`XjGYkU`) | eleven_v4 | 0.4 / 0.75 / 0.5 | +3반음 |
| 사탕 마녀의 핼러윈 | `Ab` | `kid` | Kurumin Cute | Teddy (`XjGYkU`) | eleven_v4 | 0.4 / 0.75 / 0.5 | +3반음 |
| 구름 공장 | `Ab` | `nuna` | Kurumin Cute | Mark (`DUnzBk`) | eleven_v4 | 0.35 / 0.75 / 0.45 | +3반음 |
| 구름 공장 | `Bg` | `oppa` | Hopsi | Emmaline (`nDJIIC`) | eleven_v4 | 0.3 / 0.75 / 0.5 | +2반음 |
| 구름 공장 | `Cg` | `agi` | `n7Wi4g` | Lulu (`ocZQ26`) | eleven_v4 | 0.3 / 0.75 / 0.5 | +2반음 |

- 음 높이 올림은 `tools/elevenlabs/pitch_look.py` 가 파일을 제자리에서 바꾼 값(2026-11-07 사용자 결정)이고, 바꾼 파일 128개가 `tools/elevenlabs/look_pitch.json` 에 적혀 있어 두 번 올리지 않는다. 길이는 그대로 둔다.
- 영어 대명사(he/she)를 바꾼 반대 벌 줄은 새 목소리가 아니라 그 줄을 읽는 원래 배역 목소리로 받았다(`tales/<동화>/narration_el_pron_<자리><모습>.js`).

## 5. 이름 줄 목소리

이름 바꾸기에서 서버가 이름 조각을 녹음할 때, 그리고 기본 이름 조합 파일을 만들 때 쓴 목소리다(`tools/elevenlabs/name_split_manifest.json` 의 조각별 `voice`, `model`, `settings`). 줄이 속한 동화의 배역 목소리를 그대로 이어받는다. 자세한 방식은 `docs/RECORDING_NAME_SPLIT.md` 에 있다.

| 대상 | 언어 | 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 줄 수 |
|---|---|---|---|---|---|
| 홈 문구(스티커 이름) | 영어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 3 |
| 홈 문구(스티커 이름) | 한국어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 3 |
| 구름 공장 | 영어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 45 |
| 구름 공장 | 한국어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.35 | 45 |
| 나의 빨간 자동차 | 영어 | `n7Wi4g` | eleven_v4 | 0.4 / 0.75 / 0.45 | 6 |
| 나의 빨간 자동차 | 영어 | Lily | eleven_v4 | 0.25 / 0.75 / 0.7 | 5 |
| 나의 빨간 자동차 | 영어 | Lily | eleven_v4 | 0.5 / 0.75 / 0.35 | 11 |
| 나의 빨간 자동차 | 영어 | `qAZH0a` | eleven_v4 | 0.25 / 0.75 / 0.7 | 1 |
| 나의 빨간 자동차 | 한국어 | `n7Wi4g` | eleven_v4 | 0.4 / 0.75 / 0.45 | 6 |
| 나의 빨간 자동차 | 한국어 | Lily | eleven_v4 | 0.5 / 0.75 / 0.35 | 12 |
| 나의 빨간 자동차 | 한국어 | `qAZH0a` | eleven_v4 | 0.45 / 0.75 / 0.4 | 1 |
| 유니콘을 찾아서 | 영어 | Huelyn | eleven_v4 | 0.25 / 0.75 / 0.7 | 18 |
| 유니콘을 찾아서 | 영어 | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.4 | 20 |
| 유니콘을 찾아서 | 한국어 | Huelyn | eleven_v4 | 0.45 / 0.75 / 0.4 | 36 |
| 사탕 마녀의 핼러윈 | 영어 | `TC0Zp7` | eleven_v4 | 0.25 / 0.75 / 0.7 | 1 |
| 사탕 마녀의 핼러윈 | 영어 | `TC0Zp7` | eleven_v4 | 0.35 / 0.75 / 0.55 | 2 |
| 사탕 마녀의 핼러윈 | 영어 | Lily | eleven_v4 | 0.25 / 0.75 / 0.7 | 17 |
| 사탕 마녀의 핼러윈 | 영어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 14 |
| 사탕 마녀의 핼러윈 | 한국어 | `TC0Zp7` | eleven_v4 | 0.35 / 0.75 / 0.55 | 2 |
| 사탕 마녀의 핼러윈 | 한국어 | Lily | eleven_v4 | 0.45 / 0.75 / 0.4 | 24 |

## 6. 홈, 보상, 스플래시 목소리

| 쓰임 | 목소리 | 모델 | 안정성 / 유사도 / 스타일 | 출처 |
|---|---|---|---|---|
| 홈 문구(태그, 제목, 안내), 보상 말, 읽어 주기 탭 | Lily (`pFZP5J`) | eleven_v4 | 0.45 / 0.75 / 0.35 | `tools/elevenlabs/gen_home.py`, `gen_reward.py`, `gen_tab_read.py` |
| 스플래시 앱 이름 낭독(한국어, 영어) | Priyanka Sogam (`BpjGuf`) | eleven_v4 | 0.55 / 0.75 / 0.25 (`[softly]` 태그) | `tools/elevenlabs/gen_splash.py` 의 `USE`, `READS[2]` |

- 스플래시는 2026-11-08 사용자가 홈과 다른 차분한 목소리를 골랐다(한국인 원어민 목소리는 쓰지 않는다는 2026-11-02 결정에 따라 영어권 성우 목소리).

## 7. 이 표가 실제 앱과 맞는지 확인하는 방법

### 7-1. 표 만들기

- `tales/*/voice_script_el.json` 38개에서 `voices`, `voices_en`, `models`, `settings`, `use_dir`, `notes` 를 읽어 위 표를 만들었다. `gen_tale.py` 와 같은 규칙으로 합쳤다(2-1).
- 목소리 이름은 `audio/el/audition/candidates.json`, `audio/el/audition/choices.json`, `tools/elevenlabs/gen_look.py`, `tools/elevenlabs/gen_splash.py`, `tales/night_before/PLAN.md`, 각 동화 `notes` 에 id 와 함께 적힌 것만 썼다. 동화 `notes` 의 `역할=이름` 글(예: `nar=Huelyn`)은 나중에 목소리를 바꾸고 고치지 않은 것이 있어 id 와 이름을 이을 때 쓰지 않았다.

### 7-2. 파일명 해시 대조

녹음 맵(`tales/<동화>/narration_el.js`, `narration_el_en.js`, `read_narration_el.js`, `read_narration_el_en.js`)의 클립 주소가 표의 목소리로 만들어진 것인지, `gen_tale.py` 의 해시 식을 그대로 다시 계산해 확인했다. 해시에 voice id 와 모델이 들어가므로, 맞으면 그 클립은 표의 목소리로 요청해 만든 파일이다. 소리 내용(들어 보기)은 확인하지 않는다.

| 대상 | 맞음 | 틀림 | 건너뜀 |
|---|---|---|---|
| 한국어 놀이 맵 | 2,972 | 0 | 16 |
| 한국어 읽어 주기 맵 | 2,919 | 0 | 19 |
| 한국어 소리 대사(`extra`) | 278 | 0 | 22 |
| 영어 놀이 맵 | 2,983 | 0 | 16 |
| 영어 읽어 주기 맵 | 2,920 | 0 | 19 |
| 영어 소리 대사(`extra`) | 278 | 0 | 22 |

- 건너뜀은 값이 `tc`(Typecast 클립)인 배역의 구간과 ElevenLabs 클립 주소가 아닌 구간이다. 이름 나누기 줄(`name_split`)과 녹음 맵에 없는 줄은 이 검사에서 뺐다. 이름 줄은 `docs/RECORDING_NAME_SPLIT.md` 의 `verify` 로 따로 본다.
- 이 대조는 2026-12-02 에 이 문서를 쓰면서 임시 스크립트로 돌린 것이다. 스크립트는 저장소에 넣지 않았다(`gen_tale.py` 의 `clip()` 해시 식과 `en_dir()`, `lead()`, `tagged()` 를 그대로 옮긴 것).
- 작업 중 영어 목소리표와 앱 녹음 맵을 대조해 불일치가 0건이었다는 보고를 받았다. 그 대조 도구는 저장소에서 확인되지 않는다(작업용 임시 폴더에만 있었다). 위 해시 대조가 같은 취지의 확인이다.
- 2-3 의 50개 파일은 파일명이 옛 것이라 해시 대조가 소리의 목소리를 보증하지 못한다. 이 50개는 저장소에서 찾지 못해 이 표의 확인 범위 밖이다.

### 7-3. 녹음 뒤 검사 도구

| 도구 | 하는 일 |
|---|---|
| `tools/elevenlabs/asrcheck.py` | 녹음 직후 받아쓰기로 되풀이 녹음, 한국어 섞임(영어 클립), 문장과 너무 다른 소리를 걸러 낸다. `gen_tale.py`, `gen_look.py`, `gen_home.py` 가 부른다(`--no-asr` 로 끔) |
| `tools/elevenlabs/check_new.py` | 새로 만든 클립을 받아써 대본과 나란히 보여 준다(받아쓴 글이 대본보다 1.4배 넘게 길면 `<<<`) |
| `tools/elevenlabs/polish.py` | 저장 직후 다듬기. 다듬은 파일 크기는 `audio/el/polished.json`(이름 나누기는 `audio/el/polished_name_split.json`)에 적는다 |
| `tools/elevenlabs/trim_line.py`, `trim_read.py` | 녹음이 이미 있는 문장을 고칠 때 꼬리만 잘라 낸다 |

## 8. 이력

날짜와 커밋은 `git log` 로 확인한 것이다.

| 날짜 | 커밋 | 내용 |
|---|---|---|
| 2026-11-02 | `bcba9cef1` | 목소리 29개 교체(사용자 샘플 페이지 확인 2026-11-01). 33편 한국어와 영어 놀이, 읽어 주기를 다시 녹음하고 합창 5편을 다시 섞었다 |
| 2026-11-07 | `937bf9af6` | 반대 모습 아이 대사 135클립(Teddy, Mark, Emmaline, Lulu, Annie) 녹음 |
| 2026-11-07 | `bbbac2278` | 반대 모습 아이 목소리 음 높이 올림(남 Teddy, Mark +3, 여 Emmaline, Lulu +2) |
| 2026-11-08 | `724704511` | 스플래시 앱 이름 낭독 목소리 녹음(차분한 목소리, 한국어와 영어) |
| 2026-11-22 | `7b93a1d2e` | 여자아이 배역을 Kurumin Cute 로 교체(다시 녹음 255줄: 한국어, 영어, 읽어 주기) |
| 2026-11-22 | `373ad1282` | 창작 동화 4편 이름 줄을 이름 조각과 고정 조각으로 나눠 녹음 |
| 2026-11-24 | `109154845` | 녹음 전수 받아쓰기 검사. 문장이 두 번 들어간 녹음 31개를 잘라 고침 |
| 2026-11-25 | `e80902813` | 영어 녹음 속 한국어 5개 고침, 영어 모드에서 한국어 녹음으로 대신 틀던 길 막음 |
| 2026-11-25 | `710876be1` | 영어 녹음에 한국어 연기 지시가 붙어 읽히던 25개 다시 녹음, 도구가 영어 보낼 글의 한글을 빼게 함 |
| 2026-12-02 | `45da9c2ff` | 영어 줄을 쉬운 말로 바꾸고 1,086개 다시 녹음(C 설정). 이름 줄 50개를 이름 나누기 방식으로 재녹음. 영어 목소리가 틀린 59개 교체. 긴 한국어 줄 나눔 |

- 2026-12-01 에 영어 목소리가 틀린 59개를 다시 녹음했다는 것은 사용자가 알려 준 날짜다. 이 작업의 결과는 12-02 커밋 `45da9c2ff` 에 함께 들어갔고, git 에 12-01 날짜 커밋은 없다.
- 2026-12-02 의 영어 쉬운 말 교체는 영어 문장 단위로 한 줄씩 바꾼 것이다. 이름이 든 줄 42개의 옛 문장과 새 문장은 `docs/RECORDING_NAME_SPLIT.md` 에 표로 있다.
- 파일 단위의 정확한 변경 목록(어느 파일이 59개이고 어느 파일이 1,086개인지)은 커밋에 파일별 표시가 없어 확인하지 못했다.

## 부록 A. 동화별 작성 당시 메모

`voice_script_el.json` 의 `notes` 를 옮긴 것이다. 목소리를 나중에 바꾸고 메모를 고치지 않은 곳이 많아 현재 값은 3장의 표가 맞다. 아이 이름은 지웠다.

### 팥죽할멈과 호랑이 (`patjuk`)

> ElevenLabs 목소리 확정 배정: nar=Lily, halmi=tc(순이 Sooni, 2026-10-30), tiger=Brian, bam=tc, jara=tc, ddong=tc, songgot=tc, jeolgu=tc, myeongseok=tc, jige=tc. tc 배역은 Typecast 클립 그대로 할멈 클립은 audio/tc/patjuk/(en/)halmi_*.mp3 (Typecast ssfm-v30, -19.5 LUFS), 맵은 narration_el*.js 에서 직접 바꿨다(gen_tale.py 를 다시 돌리면 halmi 가 옛 audio/tc/halmi_* 로 되돌아가니 주의)

### 황소와 개구리 (`frog`)

> ElevenLabs 목소리 확정 배정: nar=Annie, mom=Bella, baby=Munni, babyb=Mithi, babyc=Hopsi, ox=Roger. 아기, 꼬마 역(baby, babyb, babyc)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 토끼와 거북이 (`rabbit`)

> ElevenLabs 목소리 확정 배정: nar=Annie, rabbit=Liam, turtle=Eunha, duck=Jessica, cow=Roger, pig=Austin, dog=Munni(순무 강아지와 같은 목소리, 설정, 사용자 결정 2026-10-29), sheep=Haemi

### 해와 달이 된 오누이 (`sunmoon`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, mom=Bella, rich=Matilda, tiger=Brian, boy=Sparkles, girl=Annie ; 2026-11-22 사용자 결정: girl=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 해와 바람 (`sun_wind`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, sun=Lily, wind=Callum, man=Eric

### 커다란 순무 (`turnip`)

> ElevenLabs 목소리 확정 배정: nar=Lily, grandpa=Namchun, grandma=Huelyn, girl=Annie, dog=Munni, cat=Hopsi, mouse=Teddy. 아기, 꼬마 역(dog, cat, mouse)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여. ; 2026-11-22 사용자 결정: girl=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 사자와 생쥐 (`lion_mouse`)

> ElevenLabs 목소리 확정 배정: nar=Annie, lion=Brian, mouse=Munni. 아기, 꼬마 역(mouse)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 여우와 두루미 (`fox_crane`)

> ElevenLabs 목소리 확정 배정: nar=Lily, fox=Callum, crane=Haemi, duck=Bill, butterfly=Mithi. 아기, 꼬마 역(butterfly)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 골디락스와 곰 세 마리 (`goldilocks`)

> ElevenLabs 목소리 확정 배정: nar=Lily, goldi=Annie, dad=Brian, mom=Bella, baby=Mithi, bowl=Chaemong. 아기, 꼬마 역(baby)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여. ; 2026-11-22 사용자 결정: goldi=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 브레멘 음악대 (`bremen`)

> ElevenLabs 목소리 확정 배정: nar=Annie, donkey=Roger, dog=Munni(순무 강아지와 같은 목소리, 설정. 사용자 결정 2026-10-29: 동화 간 목소리 겹침 금지 규칙의 예외), cat=Laura, rooster=Jessica, miller=Namchun, robber=Callum, boss=Brian

### 개미와 베짱이 (`ant_grasshopper`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, hop=Callum, ant=Bella, baby=Munni, ants=Peanut, card=Teddy. 아기, 꼬마 역(baby, ants, card)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 미운 아기 오리 (`ugly_duckling`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, hero=Sparkles, mom=Bella, rooster=Callum, ducks=Laura, geese=Peanut, farmer=Namchun, cat=Matilda, hen=Jessica, swan=Annie, card=Klamon. 아기, 꼬마 역(hero, ducks, geese)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 아기 돼지 삼형제 (`three_pigs`)

> ElevenLabs 목소리 확정 배정: nar=Annie, mom=Bella, piga=Hopsi, pigb=Peanut, pigc=Mithi, wolf=Brian. 아기, 꼬마 역(piga, pigb, pigc)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여.

### 늑대와 일곱 마리 아기 염소 (`wolf_goats`)

> ElevenLabs 목소리 확정 배정: nar=Lily, mom=Bella, kid=Annie, wolf=Brian. 아기, 꼬마 역(kid)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여. 2026-10-22: 분필 먹은 늑대의 "문 열어 줘~"(한 wolf_aec1bbaaab, 영 en/wolf_173feb4a56)는 고운 목소리로 들리게 녹음 뒤 ffmpeg 로 3반음 올렸다(asetrate 1.19 + atempo 0.84, 길이 그대로). --redo 로 다시 만들면 이 처리도 다시 해야 한다.

### 콩쥐 팥쥐 (`kongjwi`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, kong=Annie, pat=Laura, step=Matilda, toad=Bill, ox=Roger, fairy=Lily, won=Daniel, sparrow=Jessica ; 2026-11-22 사용자 결정: kong=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 구름 공장 (`kkultteok`)

> ElevenLabs 배정: nar=Lily, nuna(아이)=Annie, oppa(아이)=Sparkles, agi(아이)=Munni(아기 말투 태그), dark(아기 먹구름)=Mithi, dog(강아지)=Munni(순무 강아지와 같은 목소리, 설정, 사용자 결정 2026-10-29) ; 2026-10-17 새 원고(tale-y c3-sound, 콘티판)로 다시 씀 ; 2026-11-22 사용자 결정: nuna=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 헨젤과 그레텔 (`hansel`)

> ElevenLabs 목소리 확정 배정: nar=Huelyn, hans=Sparkles, gret=Annie, father=Namchun, witch=Matilda, duck=Teddy, bird=Jessica. 아기, 꼬마 역(duck)은 아기 말투 태그([baby voice, lisping, very young child, giggly])를 대사 방향에 부여. 새엄마(step)=Lily(2026-10-22, 마녀 Matilda와 겹치지 않게). ; 2026-11-22 사용자 결정: gret=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 신데렐라 (`cinderella`)

> ElevenLabs 목소리: nar=Leejin(따뜻하고 또렷한 낭독), cind=Hope(upbeat and clear, 인어공주와 같은 목소리, 2026-11-01 Luna에서 바꿈), fairy=Haemi, step=Wisdom(우아하고 차갑지만 무섭지 않게), sisa=Ailra(큰언니, 새침하고 통통 튐), sisb=Sena(작은언니, 밝고 귀여움), prince=Sunjun. 숫자 하나~여섯은 내레이터 목소리.

### 흥부와 놀부 (`heungbu`)

> ElevenLabs 목소리 확정 배정: nar=Annie, heung=Eric, nol=Manbo, nwife=Matilda, dok=Callum

### 빨간 모자 (`red_hood`)

> ElevenLabs 목소리 확정 배정: nar=Lily, hood=Annie, wolf=Brian, granny=Huelyn, mama=Bella, hunter=Eric ; 2026-11-22 사용자 결정: hood=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 은혜 갚은 까치 (`magpie`)

> ElevenLabs 목소리 배정(2026-10-20 재기획): nar=Huelyn(여자 내레이터 돌려 쓰기, 느리고 숨 쉬는 낭독), sch=Eric(젊은 남성), snake=Matilda(구렁이 아내, 반드시 여자 목소리. 낮고 느리고 부드럽고 신비롭게, 무섭게 소리치지 않음. stability 0.6으로 음색을 고정, 해설 Huelyn과 뚜렷이 다르게 들려야 하며 너무 닮게 들리면 Haemi(ZjAPD4f11zlnEnZpKDgo)로 바꾼다), mom=Bella(엄마 원형), dad=Namchun(아버지 원형), chick=Peanut(아기 까치 합창, 짧은 대사만, 아기 말투 태그). 까치 친구들, 종, 화살은 목소리 없음. 모델 eleven_v4, 배역별 settings. 느린 진행이 목표이므로 해설 지시에 slow/unhurried/pause를 넣었다. 수 세기(n1~n5)는 또렷하고 천천히.

### 요술 항아리 (`magic_jar`)

> ElevenLabs 목소리 확정 배정: nar=Lily, farmer=Eric, wife=Bella, rich=Manbo, father=Namchun

### 별주부전 (`byeoljubu`)

> 별주부전(byeoljubu) 놀이판 대사. 기획 tales/byeoljubu/PLAN.md, 목소리 tales/byeoljubu/VOICES.md(2026-10-30 확정): nar=Gyeorina, rabbit=Sparkles for Kids, jara=Hoon, king=tc(Typecast Changbae tc_60ad08c829e878c3c7d73965, ssfm-v30, tools/typecast/gen_tale.py 로 용왕 줄만, 팥죽 halmi 방식), octo=Deoksu, doctor=wisdom, crab=Harry, gull=Yoojin, squirrel=Sejin, boar=Callum, sage=Bongpal. 한 편 안에서 목소리 겹침 없음. 모델 eleven_v4. 조작 안내 문장은 조작이 있는 장면(2, 3, 4, 6, 8, 10)에만. 교훈은 대사로 읽지 않는다(끝 화면 글자만). 8장 토끼 속마음 줄은 속삭임. 영어판은 같은 목소리, 속도 0.9.

### 백설공주 (`snow_white`)

> ElevenLabs 목소리 배정: nar=Lily(옆 동화 신데렐라, 콩쥐팥쥐는 Huelyn이라 겹치지 않게 Lily), snow=Jessica 전문판(2026-11-01 사용자: Luna 울림이 심해 교체), queen=Matilda(차갑고 우아하게, 무섭지 않게), mirror=Bella(고요하고 반짝이는 소리), hunter=Brian(안쓰럽고 부드럽게), granny=Huelyn(왕비의 변장 목소리라 왕비와 다른 목소리), prince=Eric, 난쟁이 일곱=dwarfa Namchun(맏이), dwarfb Roger, dwarfc Callum, dwarfd Bill, dwarfe Manbo, dwarff Hopsi, dwarfg Peanut(막내, 꼬마 말투). 합창 줄(ch1~ch6)은 일곱 목소리가 같은 문장을 따로 녹음하고 mix_chorus_el.py가 겹친다.

### 인어공주 (`little_mermaid`)

> ElevenLabs 목소리 배정 (2026-10-20 SPEC): nar=Annie(여자 내레이터 순환, 백설=Lily, 신데렐라=Leejin이라 Annie), mer=Hope upbeat and clear(2026-11-01 사용자: Luna 울림이 심해 교체), granny=Huelyn(따뜻한 할머니), prince=Sunjun(젊은 남성, 신데렐라 왕자 계열), witch=Matilda(마녀 계열이지만 연기 지시로 신비롭고 부드럽게, 무섭지 않게), lady=Haemi(이웃 나라 공주=하얀 집 아가씨, 같은 사람), 언니 다섯=sisa Ailra(맏언니), sisb Sena, sisc Laura, sisd Bella, sise Leejin. [언니들] 줄(ch1, ch2)은 다섯 목소리가 같은 문장을 따로 녹음하고 tales/little_mermaid/mix_chorus_el.py 가 겹친다(백설공주 mix_chorus_el.py 복사, 수정). 수 세기 클립 없음. 바다 왕은 대사 없음. 목소리 없는 장면(6번 가마솥 톡 뒤 ~ 10번): 인어공주(mer) 대사 없음, 마음은 내레이터가 말하고 화면은 표정과 "…" 종이 구름으로만 보인다. 허밍 효과음은 넣지 않는다(권장대로). 11번에서 바람이 되어 목소리가 돌아온다(mer 한 줄).

### 미녀와 야수 (`beauty_beast`)

> ElevenLabs 목소리 배정(2026-10-20): nar=Huelyn(여자 내레이터 돌려 쓰기, 백설공주 Lily, 신데렐라 Leejin 다음), belle=Yun(젊고 따뜻하고 맑은 여성, 신데렐라 오디션 후보 A-1; 신데렐라, 백설과 같은 Luna를 세 번 쓰지 않는다), beast=George(깊고 따뜻한 남성 이야기꾼, Brian보다 부드럽게; 느리고 정중하게), prince=George(야수가 변한 모습이라 같은 목소리를 일부러 쓴다, 연기 지시만 밝게), father=Namchun(할아버지, 아버지 원형), sisa=Chaemong(큰언니, 당돌), sisb=Laura(작은언니, 새침, 통통). 신데렐라 언니들(Ailra, Sena)과 겹치지 않는다. 말, 거울, 반지는 목소리 없음. 모델 eleven_v4, 배역별 settings.

### 나의 빨간 자동차 (`red_car`)

> ElevenLabs 목소리 배정(2026-10-21 확정): nar=Lily(여자 내레이터 돌려 쓰기, 이 편은 Lily), child=Sparkles for Kids(주인공, 남자아이 목소리, 확정; 대사에 성별 어휘 없음), red=Munni(빨간 자동차, 작지만 용감, 아기 말투 태그 없이 씩씩하게), police=Eric(경찰차 형아), fire=Bella(소방차 이모), amb=Namchun(구급차 삼촌), tow=Roger(견인차). 도둑 장난감, 인형, 나비는 목소리 없음. 사이렌(삐뽀삐뽀, 위이잉, 삐용삐용)과 부릉부릉은 효과음이 아니라 그 배역 목소리의 의성어(extra). "부릉부릉, 빵빵!"은 다섯 자동차 목소리로 따로 녹음한 extra.cheer 를 tales/red_car/mix_chorus_el.py 로 겹친다(chorus 항목). 모델 eleven_v4, 배역별 settings. 교훈은 대사로 말하지 않는다(9번 고마워 없음). 7번 사이렌 맞추기, 9번 수세기 없음.

### 유니콘을 찾아서 (`unicorn`)

> ElevenLabs 목소리 배정(2026-10-22, PLAN 확정 사항): nar=Huelyn(여자 내레이터 돌려 쓰기, 라푼젤 Annie 다음; 느리고 따뜻하게), kid=Annie(아이 "나", 성별 중립, 이름 없음, 맑고 또렷하게), sheep=Yoojin(양, 밝고 친근, 훌쩍이다 웃음), deer=Namchun(사슴, 낮고 순한 어른 목소리로 "아야"), horse=Klamon(말, 밝은 청년, "꼬르륵" 소리와 "고마워"), uni=경 Kyung(유니콘, 따뜻하고 차분하고 서두르지 않는 낭독 톤, 2026-10-28 사용자 선택, Sora 는 울림이 있어 교체, stability .6 style .25). 한 편 안에서 목소리가 겹치지 않는다. 수세기(4장 가시 셋)는 nar 의 extra n1~n3 목소리만, 화면 숫자 글자 없음. 조작 안내 문장은 조작이 있는 장면(1, 2, 4, 10)에만. 교훈은 대사로 읽지 않는다(끝 화면 글자만, ui). 모델 eleven_v4, 배역별 settings. ; 2026-11-22 사용자 결정: kid=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 사탕 마녀의 핼러윈 (`witch_candy`)

> ElevenLabs 목소리 배정(2026-10-28, PLAN §3 제안을 확정안으로): nar=Lily(여자 내레이터 돌려 쓰기 Lily→Huelyn→Annie, 직전 창작편 유니콘이 Huelyn, 다음 차례 Annie는 이 편에서 주인공 목소리라 건너뛰고 Lily; 따뜻하고 장난기 있는 낭독), kid=Annie(주인공, 여자아이, 「유니콘을 찾아서」, 「구름 공장」의 주인공와 같은 목소리로 동화끼리 같은 아이), witch=Laura(사탕 마녀, 다정, 엉뚱, 밝고 괴짜스러운 목소리. Matilda는 나쁜 마녀 목소리라 쓰지 않음. 대안 Chaemong), cat=Hopsi(호박이, 꼬마 목소리 돌려 쓰기, "냐옹", 코 막기), rabbit=Flicker(2026-11-01 사용자: 토끼 목소리 통일, 옛 Teddy), bear=Peanut(짧은 합창 역은 영어 아이 목소리), fox=Mithi(꼬마 목소리). 한 편 안에서 목소리가 겹치지 않고 내레이터와도 다르다. 모델 eleven_v4, 배역별 settings(마녀는 stability를 낮춰 표정 크게). 세기: extra n1~n5(하나~다섯)는 nar 목소리로 새로 녹음, 공용 숫자 클립 audio/el/count/ko_*.mp3 는 Annie(사자와 생쥐 내레이터) 목소리라 이 편 내레이터(Lily)와 맞지 않아 재사용하지 않음. 7장 "하나, 둘, 셋, 넷"은 n1~n4 를 넣을 때마다 + 줄 하나. 합창: 친구 셋(rabbit, bear, fox) 합창 6줄(ch_wow, ch_bubble, ch_metoo, ch_wantto, ch_black, ch_yuckyum)과 여섯 목소리 합창 2줄(ghost_all "오~~우~~", happy_all "해피 핼러윈! 오~우~!")은 extra 에 배역마다 따로 녹음하고 mix_chorus_el.py(red_car 방식)로 겹쳐 chorus 항목의 문장 키로 NARRATION_CLIPS 에 넣는다. 주인공 혼자 "오~~우~~"(8장)는 합창과 글자가 같아 lines 가 아니라 extra.ghost_kid(VOICE_LINES)로 둔다(코드가 자막을 따로 띄움). 결과별 대사 8벌: 색 질문 q_*(6),  정답 ok_*(4),  한 색 one_*(4),  사탕 이름 yum_*(7, 1회전 "어? 맛있다! …○○ 사탕이다!"),  yum2_*(7, 2, 3회전 "냠… ○○ 사탕이다!", PLAN §5-2),  변신 tf_nar_*(7),  변신 대사 tf_kid_*(7),  동작 tf_act_*(7) + 딸기 "어디 가!", 초콜릿 "녹았다!". 회전 전환 6줄(r_*). 5장 색 고르기: 마녀 질문 q_*(6) 뒤 T.ask 안내 ask_*(6, "○○이랑 ○○을 섞으면 무슨 색이 될까요? 톡 눌러요.", 장면표, witch_candy.js 템플릿과 같은 글자), 오답 wrong_*(4, "그건 ○○이에요.", 코드가 T.say 로 부르므로 lines). 판단: 5장 "콧물로 만든 건데… 으웩…"은 PLAN 글자 그대로지만 콧물을 안 넣은 판에서는 코드가 extra.yuck 로 대신한다. 조작 안내 문장은 조작이 있는 장면(2, 4, 5, 6²끝, 7, 9)에만. 교훈 없음(뒷표지 글 "다음엔 다른 색을 섞어 볼까요?"는 ui 글자만). 제목 「사탕 마녀의 핼러윈」(2026-10-28 사용자 확정). ; 2026-11-22 사용자 결정: kid=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 빨간 암탉 (`red_hen`)

> 빨간 암탉 녹음 대본(2026-10-31 코드와 함께 작성). voices 는 녹음 전에 정한다(PLAN §목소리 배정 제안: nar 차분한 여성 이야기꾼, hen 씩씩한 엄마, chick 높은 아이 목소리, cat 나른한 젊은 여성, dog 장난스러운 젊은 남성, pig 느리고 굵은 남성). ElevenLabs 만. 합창(chorus3 = 고양이, 개, 돼지 "난 싫어!", chorus = 다섯 배역)은 extra 에 배역마다 따로 녹음해 mix_chorus_el.py(witch_candy 방식)로 겹친 뒤 chorus 의 문장 키로 NARRATION_CLIPS 에 넣는다. 낱말 클립(W_*)은 내레이터 목소리, 영어는 앱에서 0.9배. 영어 낱말은 받아쓰기(mlx_whisper)로 반복, 발음 검사. 목소리 확정(2026-10-31): nar=Gyeorina(따뜻한 이야기꾼), hen=수진(밝고 다정한 엄마), chick=baby_Mithi(아이), cat=Yeonjin(나른, 무심), dog=Leo(젊은 남성), pig=Deoksu(굵고 느릿). 브레멘 개(Munni), 고양이(Laura)와 다른 목소리.

### 완두콩 공주 (`princess_pea`)

> ElevenLabs 목소리 배정(2026-10-21 SPEC): nar=Lily(여자 내레이터 순환, 백설 Lily, 신데렐라 Leejin, 미녀와 야수 Huelyn, 인어공주 Annie 다음이라 Lily), pea=Yoojin Kim(밝고 친근한 젊은 표준어 여성, 씩씩한 공주, 백설, 신데렐라, 인어공주의 Luna, 벨의 Yun 과 겹치지 않게 새 목소리), prince=Klamon(밝고 따뜻한 청년, 백설 Eric, 신데렐라/인어 Sunjun, 야수 George 와 다름; 1번은 한숨, 9번은 환함), queen=Huelyn(늘 웃는 늙은 왕비, 할머니 원형; 시험은 장난이므로 연기 지시는 늘 따뜻하게), king=Namchun(늙은 왕, 한 줄). 한 편 안에서 다섯 목소리가 모두 다르다. 수 세기 1~20은 왕비(queen) 목소리의 extra 클립 n1~n20 으로만 나오고 화면 글자(말풍선, 팝)는 없다. 이불 스무 장은 세지 않는다. 교훈은 대사로 말하지 않는다(부제, 끝 화면 글자만). 왕비의 포옹(8번)은 대사 없이 동작만. 합창 없음. 모델 eleven_v4, 배역별 settings.

### 라푼젤 (`rapunzel`)

> ElevenLabs 목소리 배정(2026-10-21, SPEC §6): nar=Annie(여자 내레이터 돌려 쓰기 Lily→Huelyn→Annie, 직전 두 편이 미녀와 야수 Huelyn, 빨간 자동차 Lily 라 Annie; 부드럽고 사랑스러운 낭독), rap=Sora(신데렐라 오디션 A-2 "Warm & Expressive Storyteller", 젊은 서울 여성, 표현이 풍부, 허밍 "라라라~"와 기쁨, 놀람 표정이 큰 역이라 선택. 공주 목소리로 Luna 는 백설, 신데렐라, 인어에 세 번, Yun 은 미녀에 써서 새 목소리를 쓴다. 허밍이 밋밋하면 Yoojin(Cm89zxZzEGaMu7ajYw2K, 밝고 친근)으로 바꾼다), gothel=Matilda(마녀, 새엄마 원형, 헨젤 마녀, 인어 마녀, 백설 왕비와 같은 목소리, 엄하고 투덜거리지만 소리 지르지 않게 연기 지시, stability .55 로 음색 고정. 헨젤 마녀와 너무 같게 들리면 Wisdom(Pyj2w3lxZ0VMpAJ4CmRu, 격식 있고 절제된 중년)으로), father=Namchun(할아버지, 아버지 원형), mother=Bella(엄마 원형), prince=Klamon(N-5 한국어 전문 밝고 따뜻한 청년, 백설 왕자 Eric, 신데렐라, 인어 왕자 Sunjun, 미녀 George 와 다른 목소리; 미운 아기 오리에서 카드 한 줄만 썼던 목소리. 어색하면 Taehyun(T6CkalnggsFZDOXwglLf)). 아기, 새, 토끼, 말은 목소리 없음. 허밍 "라라라, 라라라~"는 라푼젤 목소리의 extra.hum(말풍선 없음, vo). 수 세기 없음. 교훈은 대사로 읽지 않는다(끝 화면 글자만). 모델 eleven_v4, 배역별 settings.

### 개구리 왕자 (`frog_prince`)

> ElevenLabs 목소리 배정(2026-10-21 확정): nar=Huelyn(여자 내레이터 돌려 쓰기, 미녀와 야수 Huelyn, 인어공주 Annie, 빨간 자동차 Lily 다음 차례), prin=Annie(공주: 여자아이 원형, 가볍고 밝다가 7장부터 작아진다), frog=Will(개구리: 느긋한 낙천가 목소리를 느리고 살짝 쉰 개구리 말투로, 연기 지시로만), king=Namchun(아버지 원형, 부드럽지만 단호), prince=Eric(젊은 남성 왕자 원형; 개구리와 다른 목소리, 마법이 풀린 것을 목소리로도 알린다, 한 편 안에서 목소리 겹침 없음). 빵 세기 하나, 둘, 셋은 공주 목소리의 소리 대사(extra n1~n3)로만 나오고 글 말풍선은 없다. 합창 없음. 모델 eleven_v4, 배역별 settings. 교훈은 대사로 말하지 않는다(끝 화면 글자, 부제만). 벽에 던지는 장면은 베개 위에 포옥 떨어지는 말로만(아픈 표현 없음). ; 2026-11-22 사용자 결정: prin=Kurumin Cute(UiDW9qKjB9LaJDdoINsZ), 여자아이 배역 목소리 통일(Annie 에서 바꿈)

### 잠자는 숲속의 공주 (`sleeping_beauty`)

> ElevenLabs 목소리 배정(2026-10-21 확정, 한 편 안에서 겹치지 않음): nar=Huelyn(여자 내레이터 돌려 쓰기, 빨간 자동차 Lily 다음), king=Namchun(아버지 원형), queen=Bella(엄마 원형), princess=Annie(부드럽고 사랑스러운 소녀; 백설, 신데렐라, 인어의 Luna 를 네 번째로 쓰지 않는다), 요정 여섯=fred Lily(요정 원형), forange Sarah, fyellow Laura, fgreen Jessica, fblue Chaemong, fpurple Busan SS(한 줄씩), young=Yun(막내 요정, 대사가 가장 많아 또렷한 한국어 젊은 여성), old=Haemi(잊힌 요정, 인자한 어르신, 섭섭하지만 무섭지 않게), granny=MJay(물레 할머니, 나이 든 여성 이야기꾼), prince=Eric, grandpa=Bongpal(유쾌한 노인). 시녀, 경비병, 요리사, 꼬마, 동물은 목소리 없음. 모델 eleven_v4, 배역별 settings. 교훈은 대사로 말하지 않는다(부제, 끝 화면 글자만). 2번 세기 "하나~일곱"은 extra(count1~7) 로 해설이 작게 따라 셀 뿐 화면 글자 없음. 합창 없음. 입맞춤 없음, 피 없음.

### 호두까기 인형 (`nutcracker`)

> 호두까기 인형 녹음 대본(2026-11-28 코드와 함께, build_scripts.py 가 만든다). ElevenLabs 만, 아직 녹음 전. 배역 목소리(audio/el/audition/choices.json 원칙): nar=Huelyn(요정 Lily, 여자아이 Annie 와 겹치지 않는 해설), clara=Annie(여자아이), fritz=Sparkles(남자아이), godfather=Namchun(할아버지), doll, prince=Eric(젊은 남성, 인형과 왕자는 한 배역 한 목소리 PLAN §3), king=Callum(우스운 악역, 통통 튀는 중저음), fairy=Lily(요정). 크리스마스 다른 세 편(gb_, es_, nb_)의 내레이터와 voice_id 가 겹치지 않는지 녹음 전에 확인. 영어는 앱에서 0.9배로 들어 본다.

### 크리스마스 전날 밤 (`night_before`)

> 크리스마스 전날 밤 녹음 대본(2026-11-28 코드와 함께 작성, 아직 녹음 안 함). ElevenLabs 만, 모델 eleven_v4, 영어는 앱에서 0.9배. 배역(audio/el/audition/choices.json 원형): nar = 아빠 1인칭 내레이터 → Hyuk Romantic Male Lead(2026-11-28 사용자가 Namchun, James, Hyuk 세 가지를 들어 보고 골랐다), santa = 굵고 따뜻한 노인 → Bill. 6장 이름 부르기 네 줄과 12장 인사 한 줄만. 엄마, 아이, 순록, 생쥐는 대사 없음. 연기 방향: 잠자리 동화라 낮고 부드럽게 속삭이듯, 놀란 줄(toneup)만 조금 크게. 운율 있는 시라 줄 끝에서 쉼.

### 진저브레드맨 (`gingerbread`)

> 진저브레드맨 녹음 대본(2026-11-28 코드와 함께, mk_script.py 가 만든다). ElevenLabs 만, 모델 eleven_v4, 영어는 앱에서 0.9배. 목소리(audio/el/audition/choices.json 배정 원칙): nar=Annie, man=Sparkles, granny=Huelyn, grandpa=Namchun, thresha=Eric, threshb=Laura, mowa=Chaemong, mowb=Liam, cow=Haemi, pig=Austin, fox=Callum. 반복 구절 RUN 은 한 클립을 장면 4~9 여섯 번 재사용(같은 글자 = 같은 클립). 누적 구절 5줄(S5-3, S6-3, S7-3, S8-3, S9-3)은 길이가 달라 따로 녹음. 합창(S5-2 탈곡 둘, S6-2 풀 베는 둘)은 extra 에 사람마다 따로 녹음해 mix_chorus_el.py 로 겹친 뒤 chorus 의 문장 키로 NARRATION_CLIPS 에 넣는다. S10-5~7(조금, 반, 다 없어졌어)은 보통 크기로 녹음하고 화면에서 말풍선을 점점 작게 한다. 녹음 전 세 크리스마스 편 내레이터 voice_id 가 서로 다른지 확인.

### 구두장이와 요정 (`elves_shoemaker`)

> 구두장이와 요정 녹음 대본(2026-11-28 코드와 함께 작성, 아직 녹음 안 함). ElevenLabs 만, TTS 없음. 목소리는 audio/el/audition/choices.json 배정 원칙: nar=Huelyn(여자 내레이터 돌림, 여자아이 배역이 Annie 라 Annie 아님), shoe=Namchun(아버지), wife=Bella(엄마), elfa=Sparkles(남자아이), elfb=Annie(여자아이, 2026-11-27 요정 B 여자아이), custa=Eric(밝은 남성), custb=Laura(상냥한 여성), custc=Roger(느긋한 노년 남성). 헨젤과 그레텔과 같은 조합이라 요정 목소리를 바꾸려면 중심 세션이 정한다. 합창 EE1(노래 구절, 리듬 있는 말, 멜로디 없음), EE2 는 extra 의 ch_* 로 요정 A, B 를 따로 녹음한 뒤 mix_chorus_el.py 로 겹친다. R1~R6 은 읽어 주기에서 조작 안내 대신 읽는 줄(놀이에서는 안 씀), X1~X6 은 오답 반응(놀이 전용). 같은 글귀는 한 번만 녹음. 영어는 voice_script_en.json, 앱에서 0.9배. 녹음 뒤 mlx_whisper 받아쓰기로 반복, 한글 혼입 검사(영어 녹음 글에 한국어 연기 지시 금지).

## 부록 B. 목소리 id

| 목소리 | id | 쓰는 동화 수 | 이름 출처 | 동화 메모에 적힌 이름(참고, 옛 기록 포함) |
|---|---|---|---|---|
| Annie | `Lb7qkOn5hF8p7qfCDH8q` | 14 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json`, `tools/elevenlabs/gen_look.py` | Annie |
| Austin | `4tLzQecqf3Jg3zct76Fm` | 1 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Austin |
| Bella | `hpp4J3VqNfWAUOO0d1Us` | 16 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Bella |
| Bill | `pqHfZKP75CvOlQylNhV4` | 4 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Bill |
| Callum | `N2lVS1w4EtoT3dr4eOWO` | 10 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Callum |
| Chaemong | `DGDjWy2CQ8Ishu0meQte` | 1 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Chaemong |
| Daniel | `onwK4e9ZLuTAKqWW03F9` | 1 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Daniel |
| Deoksu | `IAETYMYM3nJvjnlkVTKI` | 3 | `audio/el/audition/candidates.json` | Austin, Deoksu |
| Eric | `cjVigY5qzO86Huf0OWal` | 3 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Eric |
| Haemi | `ZjAPD4f11zlnEnZpKDgo` | 6 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Haemi |
| Hopsi | `ygoBNrnmTEdu5NtDTmAY` | 7 | `audio/el/audition/choices.json`, `tools/elevenlabs/gen_look.py` | Hopsi, Sparkles |
| Huelyn | `gnWujHp24oqX3I03lRbU` | 19 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Gyeorina, Huelyn |
| Hyuk Romantic Male Lead | `UK1eVlwc1cZYC3XJJa4H` | 1 | `tales/night_before/PLAN.md` | - |
| Jessica | `cgSgspJ2msm6clMCkdW9` | 8 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Jessica, Yeonjin, Yoojin |
| Jessica Anne Bogart | `lxYfHSkYm1EzQzGhdbfc` | 1 | `tools/elevenlabs/gen_splash.py` | MJay |
| Kurumin Cute | `UiDW9qKjB9LaJDdoINsZ` | 10 | `tools/elevenlabs/gen_look.py` | Annie, Kurumin Cute |
| Laura | `FGY2WhTYpPnrIDTdsKH5` | 8 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Laura |
| Liam | `TX3LPaxmHKxFdv7VOQHJ` | 1 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Liam |
| Lily | `pFZP5JQG7iQjIQuC4Bku` | 19 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Gyeorina, Huelyn, Lily |
| Manbo | `ZZ4xhVcc83kZBfNIlIIz` | 4 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Harry, Manbo |
| Matilda | `XrExE9yKIg1WjnnlVkGX` | 3 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Matilda |
| Mithi | `MIl0Flub6Sc9KSkX2A42` | 7 | `audio/el/audition/choices.json` | Mithi |
| Namchun | `5ON5Fnz24cnOozEQfGAm` | 3 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Namchun |
| Peanut | `rBkiq5ZQ43ogwd6i4uIQ` | 6 | `audio/el/audition/choices.json` | Peanut |
| Priyanka Sogam (Late Night Radio) | `BpjGufoPiobT79j2vtj4` | 1 | `tools/elevenlabs/gen_splash.py` | - |
| Roger | `CwhRBWXzGAHq8TQ4Fs17` | 1 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Roger |
| Sparkles | `tapn1QwocNXk3viVSowa` | 3 | `audio/el/audition/candidates.json`, `audio/el/audition/choices.json` | Sparkles |
| Teddy | `XjGYkUkzth8BPs29fmcV` | 3 | `audio/el/audition/choices.json`, `tools/elevenlabs/gen_look.py` | Teddy |
| (이름 기록 없음) | `1SM7GgM6IMuvQlz2BwM3` | 1 | - | Will |
| (이름 기록 없음) | `5l5f8iK3YPeGga21rQIX` | 2 | - | Sora |
| (이름 기록 없음) | `EkK5I93UQWFDigLMpZcX` | 13 | - | Brian, Roger |
| (이름 기록 없음) | `F9mMsBUFaCLedtYXXjLD` | 2 | - | Leejin |
| (이름 기록 없음) | `NOpBlnGInO9m6vDvFkFC` | 2 | - | Bongpal |
| (이름 기록 없음) | `TC0Zp7WVFzhA8zpTlRqV` | 9 | - | Laura, Matilda, Wisdom |
| (이름 기록 없음) | `a4CnuaYbALRvW39mDitg` | 4 | - | Klamon |
| (이름 기록 없음) | `c6SfcYrb2t09NHXiT80T` | 8 | - | Eric, Sunjun |
| (이름 기록 없음) | `cBOtnpVZNlQ5VJygXGB8` | 2 | - | Eunha |
| (이름 기록 없음) | `ljo9gAlSqKOvF6D8sOsX` | 1 | - | Hoon |
| (이름 기록 없음) | `n7Wi4g1bhpw4Bs8HK5ph` | 12 | - | Leo, Munni, Sparkles |
| (이름 기록 없음) | `oZLQ9kHPMuIyd7Ja0YNU` | 1 | - | Sejin |
| (이름 기록 없음) | `piI8Kku0DcvcL6TTSeQt` | 10 | - | Ailra, Chaemong, Flicker, Liam, Sparkles, Yoojin, Yoojin Kim |
| (이름 기록 없음) | `qAZH0aMXY8tw1QufPN0D` | 17 | - | Eric, Namchun |
| (이름 기록 없음) | `qNkzaJoHLLdpvgh5tISm` | 3 | - | George, Roger |
| (이름 기록 없음) | `r1KmysJdVYZjJCm4mL3b` | 1 | - | Jessica |
| (이름 기록 없음) | `tnSpp4vdxKPjI9w0GnoV` | 4 | - | Hope, Yun |
| (이름 기록 없음) | `vJ170fCwESgE1tjW39So` | 3 | - | Sena |
