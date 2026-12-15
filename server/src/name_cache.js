// 이름 녹음 재사용 저장소(R2 바인딩 NAME_CACHE, 2026-12-15 사용자 결정: 녹음 비용 절약).
// 같은 글·같은 목소리·같은 문맥으로 이미 만든 이름 녹음이 있으면 ElevenLabs 를 부르지 않고 그것을 준다.
// 원칙
//  - 계정과 절대 잇지 않는다: 키는 ElevenLabs 요청 내용의 sha256 뿐이고, 메타데이터에도 계정 id·실행 id·토큰을 넣지 않는다.
//  - 두 칸: 새로 만든 녹음은 new/<키>.mp3 에 넣고(검사 전), 다른 집에 다시 주는 것은 ok/<키>.mp3 만 읽는다.
//    개발자 컴퓨터 도구(tools/elevenlabs/name_cache_sync.py)가 new/ 를 받아 말 되풀이·내용 검사를 하고 통과한 것만 ok/ 로 올린다.
//  - 바인딩이 없거나 R2 읽기·쓰기가 실패하면 조용히 넘어가 지금처럼 새로 만든다.
import { ApiError, E, bytesToB64url, jsonResponse, sha256Hex, timingSafeEqual } from './util.js';

// 저장 형식 버전. 키 구성이나 녹음 방식(출력 형식 등)을 바꾸면 올린다 → 옛 녹음은 다시 쓰이지 않는다.
export const NAME_CACHE_FORMAT = 'nc1';
const HEX64 = /^[0-9a-f]{64}$/;
const OBJ_RE = /^(new|ok)\/([0-9a-f]{64})\.mp3$/;
const MIN_ADMIN_TOKEN = 32; // 이보다 짧은 비밀값은 없는 것으로 친다(약한 값으로 열리지 않게)
const MAX_META_TEXT = 1500; // 보낸 글(인코딩 뒤)이 이보다 길면 저장하지 않는다(R2 메타데이터 한도 2KB 안에 두기)

// 키 순서를 정렬한 JSON(같은 값이면 언제나 같은 글)
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}

// 키 = sha256(형식 버전 + ElevenLabs 에 실제로 보내는 것 전부 + 언어·옛 앱 여부).
// req 는 name.js elRequest() 가 만든 것과 같은 객체다(보내는 내용과 키가 한 곳에서 나온다):
//   voice(목소리 id, 모습별 목소리 포함), format(출력 형식), body = { text, model_id, voice_settings, previous_text?, next_text?, language_code? }.
// enable_logging(기록 남김 옵션)은 소리를 바꾸지 않으므로 넣지 않는다.
export function cacheKey(req, info) {
  return sha256Hex(canon({ f: NAME_CACHE_FORMAT, voice: req.voice, format: req.format, body: req.body, lang: info.lang, legacy: !!info.legacy }));
}

const okKey = (key) => 'ok/' + key + '.mp3';
const newKey = (key) => 'new/' + key + '.mp3';

// ok/ 에 있으면 그 녹음(ArrayBuffer), 없거나 실패하면 null
export async function cacheGet(env, key) {
  if (!env.NAME_CACHE || !HEX64.test(key || '')) return null;
  try {
    const o = await env.NAME_CACHE.get(okKey(key));
    if (!o) return null;
    const buf = await o.arrayBuffer();
    return buf && buf.byteLength >= 100 ? buf : null;
  } catch {
    console.error('name_cache: get 실패'); // 키·글은 쓰지 않는다
    return null;
  }
}

// new/ 에 넣는다. waitUntil 이 있으면 응답을 기다리게 하지 않는다. 실패는 삼킨다.
// meta: { text, lang, tale, line, piece, created } — 검사용 정보만(계정·실행 id 없음).
export async function cachePutNew(env, key, buf, meta, waitUntil) {
  if (!env.NAME_CACHE || !HEX64.test(key || '')) return;
  let text;
  try {
    text = encodeURIComponent(meta.text || '');
  } catch {
    return;
  }
  if (text.length > MAX_META_TEXT) return;
  const customMetadata = {
    v: NAME_CACHE_FORMAT,
    text, // URI 인코딩(R2 메타데이터에는 ASCII 만 둔다). 관리 엔드포인트가 풀어서 돌려준다
    lang: String(meta.lang || ''),
    tale: String(meta.tale || ''),
    line: String(meta.line || ''),
    piece: String(meta.piece ?? ''),
    created: String(meta.created || ''),
  };
  const p = (async () => {
    try {
      await env.NAME_CACHE.put(newKey(key), buf, { httpMetadata: { contentType: 'audio/mpeg' }, customMetadata });
    } catch {
      console.error('name_cache: put 실패');
    }
  })();
  if (waitUntil) waitUntil(p);
  else await p;
}

// ---------- 관리 엔드포인트(개발자 컴퓨터용) ----------
// 비밀값 NAME_CACHE_ADMIN_TOKEN(wrangler secret) 이 없거나 바인딩이 없으면 404(있는지 드러내지 않는다).
//  GET    /v1/admin/namecache/list?prefix=new|ok&cursor=&limit=   → { items: [{ key, size, uploaded, meta }], cursor, truncated }
//  GET    /v1/admin/namecache/item?key=new/<hex>.mp3              → mp3, 헤더 x-name-cache-meta = base64url(JSON 메타)
//  POST   /v1/admin/namecache/promote?key=<hex>                   → new/<hex>.mp3 를 ok/ 로 복사(검사한 날 추가)한 뒤 new 삭제
//  DELETE /v1/admin/namecache/item?key=new/<hex>.mp3 (또는 ok/)  → 삭제
export const ADMIN_PREFIX = '/v1/admin/namecache/';

function metaOut(m) {
  if (!m) return {};
  const out = { ...m };
  try {
    if (typeof out.text === 'string') out.text = decodeURIComponent(out.text);
  } catch {}
  return out;
}

async function adminAuth(request, env) {
  const secret = env.NAME_CACHE_ADMIN_TOKEN;
  if (!env.NAME_CACHE || typeof secret !== 'string' || secret.length < MIN_ADMIN_TOKEN) throw new ApiError(404, 'not_found');
  const m = /^Bearer (\S{1,512})$/.exec(request.headers.get('authorization') || '');
  // 해시끼리(길이가 같은 글) 끝까지 비교해 시간으로 새지 않게 한다.
  const given = await sha256Hex(m ? m[1] : '');
  const want = await sha256Hex(secret);
  if (!timingSafeEqual(given, want) || !m) throw E.unauthorized();
}

export async function nameCacheAdmin(request, env, url) {
  await adminAuth(request, env);
  const path = url.pathname.replace(/\/+$/, '');
  const route = `${request.method} ${path}`;
  const q = url.searchParams;
  const R2 = env.NAME_CACHE;
  const json = (b, s = 200) => jsonResponse(b, s);

  if (route === 'GET /v1/admin/namecache/list') {
    const prefix = q.get('prefix') || 'new';
    if (prefix !== 'new' && prefix !== 'ok') throw E.badRequest();
    const limit = Math.min(1000, Math.max(1, Number(q.get('limit')) || 500));
    const r = await R2.list({ prefix: prefix + '/', limit, ...(q.get('cursor') ? { cursor: q.get('cursor') } : {}), include: ['customMetadata'] });
    const items = [];
    for (const o of r.objects || []) {
      const mm = OBJ_RE.exec(o.key);
      if (!mm) continue;
      items.push({ key: mm[2], size: o.size, uploaded: o.uploaded ? new Date(o.uploaded).toISOString() : null, meta: metaOut(o.customMetadata) });
    }
    return json({ items, truncated: !!r.truncated, cursor: r.truncated ? r.cursor : null });
  }
  if (route === 'GET /v1/admin/namecache/item' || route === 'DELETE /v1/admin/namecache/item') {
    const k = q.get('key') || '';
    if (!OBJ_RE.test(k)) throw E.badRequest();
    if (request.method === 'DELETE') {
      await R2.delete(k);
      return json({ ok: true });
    }
    const o = await R2.get(k);
    if (!o) throw new ApiError(404, 'not_found');
    const meta = bytesToB64url(new TextEncoder().encode(JSON.stringify(metaOut(o.customMetadata))));
    return new Response(await o.arrayBuffer(), { status: 200, headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'x-name-cache-meta': meta } });
  }
  if (route === 'POST /v1/admin/namecache/promote') {
    const key = q.get('key') || '';
    if (!HEX64.test(key)) throw E.badRequest();
    const o = await R2.get(newKey(key));
    if (!o) throw new ApiError(404, 'not_found');
    const checked = new Date().toISOString().slice(0, 10);
    await R2.put(okKey(key), await o.arrayBuffer(), { httpMetadata: { contentType: 'audio/mpeg' }, customMetadata: { ...(o.customMetadata || {}), checked } });
    await R2.delete(newKey(key));
    return json({ ok: true, key });
  }
  throw new ApiError(404, 'not_found');
}
