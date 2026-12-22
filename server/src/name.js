// 이름 바꾸기 녹음 (docs/NAME_CHANGE_PLAN.md, 규칙은 docs/SYNC_API.md '이름 바꾸기').
// 원칙: 아이 이름은 계정 기록(KV)과 로그에 남기지 않는다. 요청마다 받아 ElevenLabs 에 보내고 mp3 를 바로 돌려준다.
// KV 에는 숫자·동화 id·실행 id 만 둔다. 쓰기를 아끼려고 계정 기록(acct:<id>) 하나에 이름 기능 상태(name)를 묶는다.
// 2026-12-15 사용자 결정(녹음 비용 절약): 만든 이름 녹음은 계정과 잇지 않은 채 R2 재사용 저장소(name_cache.js)에 남겨,
// 검사를 통과한 것(ok/)은 같은 글·같은 목소리·같은 문맥 요청에 다시 준다. 권한·한도 검사는 저장소 적중이어도 똑같이 먼저 한다.
import { ApiError, E, randomToken, sha256Hex } from './util.js';
import { cacheGet, cacheKey, cachePutNew } from './name_cache.js';
import { fill, valid, validLook, ORIGINAL, ORIGINAL_LOOK } from './name_form.js';
import { isBanned } from './banned_names.js';
import { NAME_LINES, NAME_LINES_VERSION } from './name_lines.js';

export const PREVIEWS_PER_DAY = 10;
// 2026-11-22 이름 조각 + 고정 조각: 서버는 줄 전체가 아니라 이름 조각(pieces[n])만 녹음한다. 상한은 모두 조각 단위.
export const PER_PIECE_LIMIT = 2; // 확정한 같은 설정의 녹음 재시도 여유(조각·언어별, UTC 하루 단위)
export const PER_LINE_LIMIT = PER_PIECE_LIMIT; // 옛 이름(줄마다 이름 조각은 하나뿐이라 같은 값)
export const MAX_LEGACY_CHARS = 600;        // 옛 앱 요청(조각 번호 없음): 줄 전체 글 상한
export const MAX_PIECE_CHARS = 160;         // 이름 조각 보낼 글 상한(통째 줄 포함, 긴 이름 4자·12자를 넣어도 넘지 않는 값)
export const DEFAULT_DAILY_LINE_CAP = 30000; // 서버 전체 하루 상한(이름 조각 녹음 수). 넘으면 busy. env.NAME_DAILY_LINE_CAP 으로 바꾼다
export const MAX_NAME_BODY = 1024;
const NAME_KEYS = ['A', 'B', 'C', 'D', 'A_en', 'B_en', 'C_en', 'D_en'];
const EL_URL = 'https://api.elevenlabs.io/v1/text-to-speech/';
const EL_HISTORY_URL = 'https://api.elevenlabs.io/v1/history/';

export const NE = {
  notOwned: () => new ApiError(403, 'not_owned'),
  noCredit: () => new ApiError(402, 'no_credit'),
  nameInvalid: () => new ApiError(400, 'name_invalid'),
  nameBanned: () => new ApiError(400, 'name_banned'),
  lookInvalid: () => new ApiError(400, 'look_invalid'),
  runMissing: () => new ApiError(404, 'run_invalid'),
  quota: () => new ApiError(429, 'quota_exceeded'),
  tts: () => new ApiError(502, 'tts_failed'),
  busy: () => new ApiError(503, 'busy'),
};

// ---------- 템플릿 색인 ----------
const INDEX = new Map(); // `${tale}|${id}` → line
for (const [tale, lines] of Object.entries(NAME_LINES)) for (const l of lines) INDEX.set(tale + '|' + l.id, l);
// 2026-12-20 사용자 결정: 「산타 할아버지가 선물 준대!」(xmas_tree)는 내년 크리스마스에 낸다.
// 출시 전 동화는 name_lines.js 데이터를 그대로 두고 이름 대상(카탈로그·quota newFree·실행·줄 녹음·grantTicket covered)에서만 뺀다.
// 다시 켜려면 이 목록에서 지운다(앱은 tales/catalog.js 의 hidden: true 를 함께 지운다).
export const UNRELEASED_TALES = ['xmas_tree'];
let unreleased = UNRELEASED_TALES;
export let NAME_TALES = [];   // 이름 대상(출시된 동화 + home)
let TALE_IDS = [];
// 2026-11-24 사용자 결정(새 창작 동화 규칙): 출시 때의 네 편. 이 목록에 없는 창작 동화가 name_lines.js 에 들어오면 '새 동화'다.
// 자격(eligible: '모든 동화 열기'를 샀거나 변경권을 사거나 받은 적 있음)이 있고 covered 에 그 동화가 없으면,
// 그 새 동화만 대상으로 하는 실행(kind 'new')을 변경권 없이 한 번 만들 수 있다. 출시 네 편은 언제나 변경권이 필요하다.
export const LAUNCH_TALES = ['kkultteok', 'red_car', 'unicorn', 'witch_candy'];
let NEW_TALES = [];
const hasPiece = (p) => !!(p && p.n != null && p.pieces && p.pieces[p.n]);
const piecesOf = (t) => NAME_LINES[t].reduce((m, l) => m + (hasPiece(l.ko) ? 1 : 0) + (hasPiece(l.enRec) ? 1 : 0), 0);
const RECORDINGS = Object.keys(NAME_LINES).reduce((n, t) => n + piecesOf(t), 0); // 데이터 전체(출시 전 동화 포함)
// 앱에 내보낼 조각 모양(목소리 등 녹음 내부 값은 빼고): 고정 조각 주소(앱 묶음)·간격·이름 조각 자리
const pubPieces = (p) => (p ? p.pieces.map((x) => ({ k: x.k, tpl: x.tpl, ...(x.gap != null ? { gap: x.gap } : {}), ...(x.url ? { url: x.url } : {}), ...(x.urls ? { urls: x.urls } : {}), ...(x.slots ? { slots: x.slots, g: x.g || [] } : {}) })) : null);

let catalogCache = null;
function setTaleLists() {
  NAME_TALES = Object.keys(NAME_LINES).filter((t) => !unreleased.includes(t));
  TALE_IDS = NAME_TALES.filter((t) => t !== 'home');
  NEW_TALES = TALE_IDS.filter((t) => !LAUNCH_TALES.includes(t));
  catalogCache = null;
}
setTaleLists();
// 시험용: 출시 전 목록을 바꾼다(빈 목록 = 모두 출시한 것처럼). 인자 없이 부르면 원래 목록으로
export function _setUnreleased(list = UNRELEASED_TALES) { unreleased = [...list]; setTaleLists(); }
export function catalog() {
  if (catalogCache) return catalogCache;
  const tales = {};
  for (const t of NAME_TALES) {
    tales[t] = {
      lines: NAME_LINES[t].map((l) => ({
        id: l.id, key: l.key, keyEn: l.keyEn, tpl: l.tpl, en: l.en, tplEn: l.tplEn, mode: l.mode,
        seg: l.ko ? l.ko.seg : null, segEn: l.enRec ? l.enRec.seg : null,
        langs: [...(hasPiece(l.ko) ? ['ko'] : []), ...(hasPiece(l.enRec) ? ['en'] : [])], // 서버가 이름 조각을 녹음하는 언어
        pieces: pubPieces(l.ko), piecesEn: pubPieces(l.enRec),
        n: l.ko ? l.ko.n : null, nEn: l.enRec ? l.enRec.n : null,
        g: l.g || [], // 주인공 모습(look)에 따라 결과가 달라지는 자리(영어 대명사·모습별 목소리)
      })),
    };
  }
  catalogCache = { version: NAME_LINES_VERSION, slots: ORIGINAL, originalLook: ORIGINAL_LOOK, tales };
  return catalogCache;
}

// ---------- 계정 안의 이름 기능 상태 ----------
// tickets는 아직 쓰지 않은 변경권, remaining은 사용한 변경권에서 동화별로 남은 횟수다.
// changes는 동화마다 마지막으로 확정한 녹음이다. 날짜와 관계없이 다른 동화를 바꿔도 이어 받을 수 있다.
const owner = t => t === 'home' ? 'witch_candy' : t;
const scope = t => t === 'witch_candy' ? [t, 'home'] : [t];
const addCredits = (left, tales) => {
  const next = { ...left };
  for (const t of tales) if (t !== 'home') next[t] = (next[t] || 0) + 1;
  return next;
};
// 2026-11-24: 동화마다 무료 첫 설정을 없앴다. first 는 예전 기록을 깨지 않게 읽고 합치기만 하고 새로 늘리지 않는다.
// 2026-11-24: eligible = 변경권을 사거나 받은 적 있음(구매 owned 도 자격으로 친다), covered = 실행을 만들 때 대상이던 동화(이름이 아니라 동화 id 만).
// 옛 기록에 covered 가 없으면 first 를 covered 로 읽는다.
// 옛 기록({ used, tickets(산 누계), covered })은 읽을 때 옮긴다: 생성을 한 번이라도 했으면 first = covered,
// tickets = 산 누계 − (포함분 1회를 뺀 쓴 횟수)(남은 장수). 다음에 쓸 때 옛 필드는 사라진다.
export function nameState(rec) {
  const n = rec.name || {};
  let first, tickets, covered;
  if (Array.isArray(n.first)) {
    first = n.first;
    tickets = Number(n.tickets) || 0;
    covered = Array.isArray(n.covered) ? n.covered : first;
  } else {
    const used = Number(n.used) || 0;
    first = used >= 1 && Array.isArray(n.covered) ? n.covered.filter((t) => TALE_IDS.includes(t)) : [];
    tickets = Math.max(0, (Number(n.tickets) || 0) - Math.max(0, used - 1));
    covered = first;
  }
  let run = n.run || null;
  if (run && !run.kind) run = { id: run.id, tales: run.tales, kind: run.backfill ? 'first' : 'ticket' };
  // 옛 서버에는 마지막 실행 범위만 남는다. 남은 횟수 표를 한 번만 만들고, 옛 만료 시각은 무시한다.
  const remaining = n.remaining || (run?.kind === 'ticket' ? addCredits({}, run.tales) : {});
  return {
    first,
    tickets,
    run,
    remaining,
    changes: n.changes || {},
    pv: n.pv || null,                    // { d: 'YYYY-MM-DD', n } 미리 듣기
    tx: Array.isArray(n.tx) ? n.tx : [], // 이 계정이 쓴 이용권 거래의 해시(삭제·연결 때 정리용)
    eligible: n.eligible === true || tickets > 0 || (Array.isArray(n.tx) && n.tx.length > 0),
    covered,
  };
}

// 구판은 동화별 사용 기록을 따로 남기지 않았다. 마지막 변경권에서 성공한 녹음의 키가
// 아직 남아 있으면 사용한 것으로 옮긴다. 기록이 이미 지워졌으면 남은 한 번을 보장한다.
export async function migrateNameUsage(env, rec) {
  if (!rec.name?.run || rec.name.remaining) return false;
  const n = nameState(rec);
  const run = n.run;
  delete run.exp;
  if (run.kind === 'ticket') {
    const prefix = 'nl:' + run.id + ':';
    let cursor;
    do {
      const page = await env.ACCOUNTS.list({ prefix, cursor });
      for (const { name } of page.keys) {
        const t = owner(name.slice(prefix.length).split(':')[0]);
        if (!run.tales.includes(t)) continue;
        n.remaining[t] = 0;
        n.changes[t] = { id: run.id, kind: run.kind, legacy: true };
      }
      cursor = page.list_complete ? null : page.cursor;
    } while (cursor);
  }
  rec.name = n;
  return true;
}
// 변경권 1장을 새로 받을 때('모든 동화 열기' 구매 보너스, 아이 이름 변경권 구매).
// 2026-12-15 사용자 결정: 새 동화가 나온 뒤에 사거나 받은 사람은 그 변경권으로 전체를 정하므로 그 동화의 무료 설정이 필요 없다.
// 그래서 받는 순간 이미 있는 동화를 모두 covered 에 넣는다. 무료 설정은 그 뒤에 추가되는 동화에만 생긴다.
export function grantTicket(rec, extra = {}) {
  const n = nameState(rec);
  return { ...n, ...extra, tickets: n.tickets + 1, eligible: true, covered: [...new Set([...n.covered, ...TALE_IDS])] };
}
// 변경권 없이 이름을 넣을 수 있는 새 창작 동화(지금은 빈 목록)
export function newFreeTales(rec, newTales = NEW_TALES) {
  const n = nameState(rec);
  if (!n.eligible && !(rec.state && rec.state.owned)) return [];
  return newTales.filter((t) => !n.covered.includes(t));
}

const day = (now) => new Date(now).toISOString().slice(0, 10);

export function quota(rec, now, legacyDisplay = false) {
  const n = nameState(rec);
  const owned = !!(rec.state && rec.state.owned);
  const run = n.run && runOut(n.run);
  // 1.0의 화면은 날짜가 없으면 이미 사용한 변경권까지 잠근다. 구판 표시용 날짜만
  // 제공하고 실제 사용 권한과 녹음 이어 받기는 시간에 관계없이 동화별 기록으로 판정한다.
  if (legacyDisplay && run && (run.kind === 'new' || (run.kind === 'ticket' && TALE_IDS.some(t => n.remaining[t] > 0)))) {
    run.expiresAt = new Date(now + 2 * 86400000).toISOString();
  }
  return {
    owned,
    first: n.first,                                            // 첫 설정을 쓴 동화
    firstLeft: [],                                             // 2026-11-24 무료 첫 설정 없앰. 옛 앱 빌드가 읽어도 깨지지 않게 빈 목록으로 둔다
    tickets: n.tickets,                                        // 남은 아이 이름 변경권(1.99) 장수(한 장 = 동화별 한 번)
    newFree: newFreeTales(rec),                                // 2026-11-24 새 창작 동화 무료 설정 1번(지금은 빈 목록)
    activeRun: run,
    remaining: Object.fromEntries(TALE_IDS.map(t => [t, n.remaining[t] || 0])),
    changes: Object.fromEntries(TALE_IDS.filter(t => n.changes[t]).map(t => [t, n.changes[t].id])),
    previewsLeftToday: Math.max(0, PREVIEWS_PER_DAY - (n.pv && n.pv.d === day(now) ? n.pv.n : 0)),
  };
}

// 연결 코드로 두 계정을 합칠 때(target 이 남는다).
export function mergeName(target, other) {
  const a = nameState(target), b = nameState(other);
  const remaining = { ...a.remaining };
  for (const [t, count] of Object.entries(b.remaining)) remaining[t] = (remaining[t] || 0) + count;
  return {
    first: [...new Set([...a.first, ...b.first])],
    tickets: a.tickets + b.tickets,
    run: a.run || b.run,
    remaining,
    changes: { ...b.changes, ...a.changes },
    pv: a.pv,
    tx: [...new Set([...a.tx, ...b.tx])],
    eligible: a.eligible || b.eligible,
    covered: [...new Set([...a.covered, ...b.covered])],
  };
}

// ---------- 서버 전체 하루 상한 ----------
async function reserveGlobal(env, now, n) {
  const cap = Number(env.NAME_DAILY_LINE_CAP) || DEFAULT_DAILY_LINE_CAP;
  const k = 'nglob:' + day(now);
  const used = Number(await env.ACCOUNTS.get(k)) || 0;
  if (used + n > cap) throw NE.busy();
  try {
    await env.ACCOUNTS.put(k, String(used + n), { expirationTtl: 2 * 86400 });
  } catch {
    // 같은 키 동시 쓰기 제한 등으로 실패해도 요청은 계속한다(상한은 대략값이면 충분).
  }
}

// ---------- 이름 검사 ----------
// names 를 검사해 깨끗한 객체를 돌려준다. 빈 글·없는 자리는 원래 이름을 쓴다(fill 이 처리).
export function checkNames(names, { throwOnError = true } = {}) {
  if (names == null) names = {};
  if (typeof names !== 'object' || Array.isArray(names)) throw E.badRequest();
  const out = {};
  const errors = {};
  for (const [k, v] of Object.entries(names)) {
    if (!NAME_KEYS.includes(k)) throw E.badRequest();
    if (v == null || v === '') continue;
    const lang = k.endsWith('_en') ? 'en' : 'ko';
    if (typeof v !== 'string' || !valid(v, lang)) errors[k] = 'invalid';
    else if (isBanned(v, lang)) errors[k] = 'banned';
    else out[k] = v;
  }
  if (throwOnError) {
    const vals = Object.values(errors);
    if (vals.includes('invalid')) throw NE.nameInvalid();
    if (vals.includes('banned')) throw NE.nameBanned();
  }
  return { names: out, errors };
}

// look: { A?, B?, C? } 각각 'b'(남자아이) | 'g'(여자아이). 없으면 원래 모습. 저장하지 않는다.
export function checkLook(look) {
  if (look == null) return {};
  if (!validLook(look)) throw NE.lookInvalid();
  return look;
}

// ---------- ElevenLabs ----------
let zeroRetention = true; // 요금제가 enable_logging=false 를 받지 않으면 한 번 실패한 뒤 끈다(이 isolate 동안)

export function _resetZeroRetention() {
  zeroRetention = true;
}

// 생성 기록 지우기: 요금제가 enable_logging=false 를 받지 않으면 ElevenLabs 가 기록(History)에 글을 남긴다.
// 응답 헤더 history-item-id 가 있으면 음성을 받자마자 DELETE /v1/history/{id}. 실패해도 요청은 실패시키지 않는다(키·글은 로그에 쓰지 않음).
// 2026-11-22 실측: 음성을 받은 바로 그 순간에는 기록이 아직 없어 404 가 나고, 1~2초 뒤에는 지워진다 → 404 면 잠깐 기다렸다 다시 지운다.
let historyRetryDelays = [1500, 4000];
export function _setHistoryRetryDelays(d) {
  historyRetryDelays = d;
}
async function deleteHistory(env, fetchFn, id) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetchFn(EL_HISTORY_URL + encodeURIComponent(id), { method: 'DELETE', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY } });
      if (res.ok) return;
      if (res.status !== 404 || i >= historyRetryDelays.length) {
        console.error('name_tts: history delete', res.status);
        return;
      }
    } catch {
      console.error('name_tts: history delete network');
      return;
    }
    await new Promise((r) => setTimeout(r, historyRetryDelays[i]));
  }
}

const EL_FORMAT = 'mp3_44100_128';
const textOk = (text, c) => typeof text === 'string' && !!text && text.length <= (c.legacy ? MAX_LEGACY_CHARS : MAX_PIECE_CHARS);

// ElevenLabs 에 보낼 요청 한 개. 녹음 소리를 바꾸는 값은 모두 여기서 나온다(재사용 저장소 키도 이것으로 만든다, name_cache.js cacheKey).
export function elRequest(rec, text, ctx) {
  const c = ctx || {};
  return {
    voice: rec.voice,
    format: EL_FORMAT,
    body: {
      text, model_id: rec.model, voice_settings: rec.settings,
      ...(c.prev ? { previous_text: c.prev } : {}), ...(c.next ? { next_text: c.next } : {}), ...(c.lang === 'en' ? { language_code: 'en' } : {}),
    },
  };
}

async function elevenlabs(env, fetchFn, rec, text, waitUntil, ctx) {
  const key = env.ELEVENLABS_API_KEY;
  if (!key) {
    console.error('name_tts: ELEVENLABS_API_KEY 없음');
    throw NE.tts();
  }
  const c = ctx || {};
  if (!textOk(text, c)) throw E.badRequest();
  const req = elRequest(rec, text, c);
  const body = JSON.stringify(req.body);
  for (let attempt = 0; attempt < 3; attempt++) {
    const url = EL_URL + encodeURIComponent(req.voice) + '?output_format=' + req.format + (zeroRetention ? '&enable_logging=false' : '');
    let res;
    try {
      res = await fetchFn(url, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' }, body });
    } catch {
      console.error('name_tts: network');
      continue;
    }
    if (res.ok) {
      const buf = await res.arrayBuffer();
      const hid = res.headers && res.headers.get && res.headers.get('history-item-id');
      if (hid && /^[A-Za-z0-9_-]{1,128}$/.test(hid)) {
        const p = deleteHistory(env, fetchFn, hid);
        if (waitUntil) waitUntil(p);
        else await p;
      }
      if (buf.byteLength < 100) throw NE.tts();
      return buf;
    }
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 400);
    } catch {}
    // zero retention 을 못 쓰는 요금제: 그 옵션만 빼고 다시 보낸다.
    if (zeroRetention && res.status >= 400 && res.status < 500 && res.status !== 429 && /logging|retention|enterprise/i.test(detail)) {
      console.error('name_tts: enable_logging=false 미지원, 옵션을 빼고 다시 보냄', res.status);
      zeroRetention = false;
      continue;
    }
    console.error('name_tts: upstream', res.status); // 본문·글은 쓰지 않는다(이름이 들어 있을 수 있다)
    if (res.status === 429 || res.status >= 500) {
      if (attempt < 2) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      continue;
    }
    break;
  }
  throw NE.tts();
}

// 재사용 저장소를 거치는 녹음(2026-12-15). ok/ 에 있으면 ElevenLabs 를 부르지 않고 그대로, 없으면 새로 만들어 new/ 에 넣는다(검사 전 칸).
// info: { lang, legacy, tale, line, piece } — lang·legacy 는 키에, 나머지는 검사용 메타데이터에만 쓴다. 계정·실행 id 는 받지 않는다.
async function tts(env, fetchFn, rec, text, deps, ctx, info, now) {
  const c = ctx || {};
  let key = null;
  if (env.NAME_CACHE && textOk(text, c)) {
    try {
      key = await cacheKey(elRequest(rec, text, c), info);
    } catch {
      key = null;
    }
    const hit = key && (await cacheGet(env, key));
    if (hit) return hit;
  }
  const buf = await elevenlabs(env, fetchFn, rec, text, deps.waitUntil, c);
  if (key) await cachePutNew(env, key, buf, { text, lang: info.lang, tale: info.tale, line: info.line, piece: info.legacy ? 'legacy' : info.piece, created: day(now) }, deps.waitUntil);
  return buf;
}

// 줄 하나의 이름 조각 보낼 글. 영어에서 이름이 비면 그 녹음에 썼던 발음 표기(예: Ee-hyun)를 쓴다. look 은 {A_g:he/she} 같은 모습 자리를 채운다.
const withOrig = (part, names) => { const n = { ...names }; for (const [k, v] of Object.entries(part.orig || {})) if (!n[k]) n[k] = v; return n; };
export function sendText(line, lang, names, look) {
  const part = lang === 'ko' ? line.ko : line.enRec;
  if (!hasPiece(part)) return null;
  return fill(part.send, withOrig(part, names), look);
}

// 이름 조각의 앞뒤 문맥(차감 없음): 나눈 줄은 [말투 태그] + 앞 조각 글 → previous_text, 뒤 조각 글 → next_text. 통째 줄은 문맥 없음.
// K(다른 배역 조각)도 글을 문맥으로 넣는다(녹음 때와 같게).
export function contextOf(line, lang, names, look) {
  const part = lang === 'ko' ? line.ko : line.enRec;
  if (!hasPiece(part)) return null;
  if (part.whole) return { lang };
  const n = withOrig(part, names);
  const txt = (x) => (x.k === 'K' ? x.tpl : fill(x.tpl, n, look));
  const before = part.pieces.slice(0, part.n).map(txt).join(' ');
  const after = part.pieces.slice(part.n + 1).map(txt).join(' ');
  return { prev: [part.tag, before].filter(Boolean).join(' ').trim() || null, next: after || null, lang };
}

// 옛 앱 호환(2026-11-22): 조각 번호(piece)가 없는 요청은 이름 조각 나눔 이전 앱 빌드다. 그 앱은 받은 녹음 한 개를 줄 전체로 쓰므로
// 줄 전체(말투 태그 + 이름 조각·고정 조각 글, 다른 배역 조각 제외)를 한 번에 녹음해 돌려준다. 옛 sendText 와 같은 글.
export function legacyText(line, lang, names, look) {
  const part = lang === 'ko' ? line.ko : line.enRec;
  if (!hasPiece(part)) return null;
  const n = withOrig(part, names);
  if (part.whole) return fill(part.send, n, look);
  return [part.tag, ...part.pieces.filter((x) => x.k !== 'K').map((x) => fill(x.tpl, n, look))].filter(Boolean).join(' ').trim();
}

// 보낼 목소리. 이름이 든 아이 대사는 그 아이의 모습(part.look.slot)에 맞는 목소리 id(part.look.voices) 로 만든다. 없으면 원래 목소리.
export function voiceFor(part, look) {
  const lk = part.look;
  if (!lk) return part.voice;
  const m = (look && look[lk.slot]) || ORIGINAL_LOOK[lk.slot];
  return (lk.voices && lk.voices[m]) || part.voice;
}

// ---------- 엔드포인트 ----------
function audio(buf, cors) {
  return new Response(buf, {
    status: 200,
    headers: {
      'content-type': 'audio/mpeg',
      'cache-control': 'no-store',
      'x-name-version': NAME_LINES_VERSION,
      ...cors,
      ...(cors['access-control-allow-origin'] ? { 'access-control-expose-headers': 'x-name-version' } : {}),
    },
  });
}

const runOut = (run, extra) => ({ runId: run.id, tales: run.tales.filter(t => NAME_TALES.includes(t)), kind: run.kind, expiresAt: null, ...extra });

// 기기가 확정할 때 만든 임의 키는 그 기기에만 남긴다. 계정에는 이번 녹음 ID만 저장한다.
// 매번 키가 달라 이름이 같아도 ID는 다르다. 같은 설정으로 재시도할 때만 ID가 다시 일치한다.
async function changeId(key, tale, names, look) {
  if (typeof key !== 'string' || !/^[0-9a-f]{48}$/.test(key)) throw E.badRequest();
  return sha256Hex(JSON.stringify([key, tale, NAME_KEYS.map(k => names[k] || ''), ['A', 'B', 'C'].map(k => look[k] || ORIGINAL_LOOK[k])]));
}
const changeOut = (t, change, resumed) => runOut({ ...change, tales: scope(t) }, resumed ? { resumed: true } : {});

// 변경권을 쓰면 각 동화에 한 번씩 더한다. 같은 동화를 다시 바꾸려고 새 장을 쓸 때만 forTale을 보낸다.
export async function nameRun(env, me, body, now, putAccount) {
  const rec = me.rec;
  const hasTale = body.tale !== undefined, hasTicket = body.ticket !== undefined;
  if (hasTale === hasTicket || (hasTicket && (body.ticket !== true || body.changeKey !== undefined)) || (hasTale && (!TALE_IDS.includes(body.tale) || body.forTale !== undefined))) throw E.badRequest();
  const n = nameState(rec);
  const cur = n.run;
  if (hasTicket) {
    const t = body.forTale;
    if (t !== undefined && !TALE_IDS.includes(t)) throw E.badRequest();
    const available = t ? n.remaining[t] > 0 : TALE_IDS.some(id => n.remaining[id] > 0);
    if (available && cur) {
      // 같은 계정에 연결한 1.0 기기는 확정 키를 보낼 수 없다. 구판 요청에만 별도의
      // 이어 받기 ID를 발급한다. 이미 확정한 동화의 ID와 잔여 횟수는 보존한다.
      if (cur.perTale && body.perTale !== true) {
        n.run = { ...cur, id: randomToken().slice(0, 22), perTale: false };
        rec.name = n;
        await putAccount(env, me.id, rec);
      }
      return runOut(n.run, { resumed: true });
    }
    if (n.tickets < 1) throw NE.noCredit();
    const tales = [...TALE_IDS, 'home'];
    await reserveGlobal(env, now, tales.reduce((s, t) => s + piecesOf(t), 0));
    const run = { id: randomToken().slice(0, 22), tales, kind: 'ticket', perTale: body.perTale === true, reservedDay: day(now) };
    rec.name = { ...n, tickets: n.tickets - 1, remaining: addCredits(n.remaining, TALE_IDS), run,
      eligible: true, covered: [...new Set([...n.covered, ...TALE_IDS])] };
    await putAccount(env, me.id, rec);
    return runOut(run);
  }

  const t = body.tale;
  const prev = n.changes[t];
  const free = newFreeTales(rec).includes(t);
  // 새 앱은 '완성하기'를 누를 때 동화별로 한 번 확정한다. 모습만 바꿔 녹음할 줄이 없어도 한 번이다.
  if (body.changeKey !== undefined) {
    const { names } = checkNames(body.names);
    const look = checkLook(body.look);
    if (!Object.keys(names).length && !Object.keys(look).some(k => look[k] !== ORIGINAL_LOOK[k])) throw E.badRequest();
    const id = await changeId(body.changeKey, t, names, look);
    if (prev?.id === id) return changeOut(t, prev, true);
    if (!free && !(n.remaining[t] > 0)) throw NE.noCredit();
    // 다른 기기에서 먼저 바꿨거나 이전 요청을 뒤늦게 다시 보내면 다음 횟수까지 쓰지 않는다.
    if ((body.previous || null) !== (prev?.id || null)) throw NE.runMissing();
    // 당일 사용한 변경권 한 장에는 각 동화 한 번이 이미 예약돼 있다. 이월분은 확정한 날에 예약한다.
    const reservedDay = day(now);
    if (free || cur?.reservedDay !== reservedDay || n.remaining[t] > 1) {
      await reserveGlobal(env, now, scope(t).reduce((sum, id) => sum + piecesOf(id), 0));
    }
    const change = { id, kind: free ? 'new' : 'ticket', reservedDay };
    if (!free) n.remaining[t]--;
    n.changes[t] = change;
    rec.name = { ...n, covered: [...new Set([...n.covered, t])] };
    await putAccount(env, me.id, rec);
    return changeOut(t, change);
  }

  // 구판의 이어 받기 요청. 이미 확정한 동화는 새 변경권을 쓰기 전까지 다시 열지 않는다.
  if (!cur?.perTale && cur?.tales.includes(t) && (cur.kind !== 'first' || rec.state.owned) &&
      (!prev || prev.id === cur.id || (cur.kind === 'ticket' && n.remaining[t] > 0))) return runOut(cur, { resumed: true });
  if (free) {
    await reserveGlobal(env, now, piecesOf(t));
    const run = { id: randomToken().slice(0, 22), tales: [t], kind: 'new', reservedDay: day(now) };
    rec.name = { ...n, run, covered: [...new Set([...n.covered, t])] };
    await putAccount(env, me.id, rec);
    return runOut(run);
  }
  throw NE.noCredit();
}

export async function nameLine(env, me, body, now, deps, cors, getAccount, putAccount) {
  const { tale, id, lang } = body;
  if (typeof tale !== 'string' || typeof id !== 'string' || (lang !== 'ko' && lang !== 'en')) throw E.badRequest();
  const line = NAME_TALES.includes(tale) ? INDEX.get(tale + '|' + id) : null; // 출시 전 동화(UNRELEASED_TALES)의 줄은 받지 않는다
  if (!line) throw E.badRequest();
  const { names } = checkNames(body.names);
  const look = checkLook(body.look);
  const part = lang === 'ko' ? line.ko : line.enRec;
  if (!hasPiece(part)) throw E.badRequest(); // 이 언어에는 이름 조각이 없다(원래 녹음·앱 묶음 대명사 두 벌을 쓴다)
  if (body.piece !== undefined && body.piece !== part.n) throw E.badRequest(); // 조각 번호를 주면 이름 조각 번호와 같아야 한다
  const legacy = body.piece === undefined; // 옛 앱 빌드: 줄 전체를 녹음해 돌려준다(legacyText)
  const textOf = () => (legacy ? legacyText(line, lang, names, look) : sendText(line, lang, names, look));
  const ctxOf = () => (legacy ? { legacy: true } : contextOf(line, lang, names, look));
  const rec = me.rec;
  const n = nameState(rec);
  const fetchFn = deps.fetch || globalThis.fetch;
  // 녹음 한 개(재사용 저장소 거침). 권한·한도 검사를 모두 지난 뒤에만 부른다.
  const record = () => tts(env, fetchFn, { ...part, voice: voiceFor(part, look) }, textOf(), deps, ctxOf(), { lang, legacy, tale, line: id, piece: part.n }, now);

  if (body.preview === true) {
    // 미리 듣기: 구매(owned)했거나, 이용권이 남았거나, 이용권 실행 중일 때만(아무것도 사지 않은 계정의 무료 생성을 막는다)
    const cur = n.run;
    if (!rec.state.owned && n.tickets < 1 && !(cur && (cur.kind === 'ticket' || cur.kind === 'new')) && !newFreeTales(rec).length) throw NE.notOwned();
    const today = day(now);
    const used = n.pv && n.pv.d === today ? n.pv.n : 0;
    if (used >= PREVIEWS_PER_DAY) throw NE.quota();
    await reserveGlobal(env, now, 1);
    const buf = await record();
    // 음성을 기다리는 사이 다른 동화를 확정했어도 최신 변경 횟수를 덮어쓰지 않는다.
    const latest = await getAccount(env, me.id);
    if (!latest) throw E.unauthorized();
    await migrateNameUsage(env, latest);
    const state = nameState(latest);
    const count = state.pv?.d === today ? state.pv.n : 0;
    latest.name = { ...state, pv: { d: today, n: count + 1 } };
    await putAccount(env, me.id, latest);
    return audio(buf, cors);
  }

  const t = owner(tale);
  const change = n.changes[t];
  const current = n.run;
  let ck, reservedDay;
  if (typeof body.runId !== 'string') throw NE.runMissing();
  if (body.changeKey !== undefined) {
    if (!change || change.id !== body.runId || change.id !== await changeId(body.changeKey, t, names, look)) throw NE.runMissing();
    reservedDay = change.reservedDay;
    ck = `nl:${change.id}:${tale}:${id}:${lang}:${part.n}:${day(now)}`;
  } else {
    // 구판은 동화 확정 요청이 따로 없다. 첫 줄에서 그 동화 몫만 쓰고, 이후 같은 실행으로만 받는다.
    const continuing = change?.legacy && change.id === body.runId;
    if (!continuing && (!current || current.perTale || current.id !== body.runId || !current.tales.includes(tale))) throw NE.runMissing();
    if ((continuing ? change : current).kind === 'first' && !rec.state.owned) throw NE.notOwned();
    if (!continuing) {
      if (current.kind === 'ticket') {
        if (!(n.remaining[t] > 0)) throw NE.noCredit();
        n.remaining[t]--;
      } else if (change) throw NE.noCredit();
      n.changes[t] = { id: current.id, kind: current.kind, legacy: true, reservedDay: current.reservedDay };
      rec.name = n;
      await putAccount(env, me.id, rec);
    }
    reservedDay = n.changes[t].reservedDay;
    ck = `nl:${body.runId}:${tale}:${id}:${lang}:${part.n}`;
  }
  const count = Number(await env.ACCOUNTS.get(ck)) || 0;
  if (count >= (body.changeKey ? PER_PIECE_LIMIT : 1)) throw NE.quota();
  if (reservedDay !== day(now) || count > 0) await reserveGlobal(env, now, 1);
  const buf = await record();
  await env.ACCOUNTS.put(ck, String(count + 1), body.changeKey ? { expirationTtl: 2 * 86400 } : undefined);
  return audio(buf, cors);
}

export function nameCheck(body) {
  const { errors } = checkNames(body.names, { throwOnError: false });
  if (body.look != null && !validLook(body.look)) errors.look = 'invalid';
  return { ok: Object.keys(errors).length === 0, errors };
}

// 아이 이름 변경권(1.99) 영수증. txKey 는 'apple:<transactionId>' 처럼 플랫폼 거래 하나.
// 2026-11-22 A안: 구매(owned)와 상관없이 누구나 산다. 응답의 owned 는 계정의 실제 구매 여부다(이용권이 전체 구매를 열지 않는다).
export async function applyRenameReceipt(env, me, txKey, now, putAccount) {
  const owned = !!me.rec.state.owned;
  const h = await sha256Hex('rename|' + txKey); // 거래 번호 원문은 저장하지 않는다
  const r = await env.ACCOUNTS.get('rename:' + h, 'json');
  const n = nameState(me.rec);
  if (r) {
    if (r.acct !== me.id) throw E.receiptInvalid(); // 다른 계정이 이미 쓴 거래
    return { owned, state: me.rec.state, quota: quota(me.rec, now), duplicate: true };
  }
  await env.ACCOUNTS.put('rename:' + h, JSON.stringify({ acct: me.id }));
  me.rec.name = grantTicket(me.rec, { tx: [...n.tx, h] });
  await putAccount(env, me.id, me.rec);
  return { owned, state: me.rec.state, quota: quota(me.rec, now) };
}

export const NAME_STATS = { tales: NAME_TALES.length, recordings: RECORDINGS }; // recordings = 이름 조각 수(언어별)
