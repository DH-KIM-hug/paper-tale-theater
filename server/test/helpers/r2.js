// 시험용 메모리 R2. Workers R2 바인딩의 get·head·put(httpMetadata, customMetadata)·delete·list(prefix, cursor, limit, include) 만 흉내 낸다.
// 실제 R2 처럼 list 는 include 에 'customMetadata' 가 있을 때만 메타데이터를 돌려주고, 메타데이터 값은 글이어야 하며 합쳐 2KB 를 넘지 못한다.
// failGet/failPut/failList 를 true 로 두면 그 동작이 예외를 던진다.
const toBytes = (v) => {
  if (v instanceof Uint8Array) return new Uint8Array(v);
  if (v instanceof ArrayBuffer) return new Uint8Array(v.slice(0));
  if (typeof v === 'string') return new TextEncoder().encode(v);
  throw new TypeError('FakeR2: 지원하지 않는 값');
};

export class FakeR2 {
  constructor() {
    this.map = new Map(); // key → { bytes, customMetadata, httpMetadata, uploaded }
    this.ops = [];        // [동작, 키] 기록
    this.failGet = this.failPut = this.failList = false;
  }
  obj(key, v, withBody) {
    const o = { key, size: v.bytes.length, uploaded: v.uploaded, customMetadata: { ...v.customMetadata }, httpMetadata: { ...v.httpMetadata } };
    if (withBody) o.arrayBuffer = async () => v.bytes.slice().buffer;
    return o;
  }
  async get(key) {
    this.ops.push(['get', key]);
    if (this.failGet) throw new Error('r2 get down');
    const v = this.map.get(key);
    return v ? this.obj(key, v, true) : null;
  }
  async head(key) {
    this.ops.push(['head', key]);
    const v = this.map.get(key);
    return v ? this.obj(key, v, false) : null;
  }
  async put(key, value, opts = {}) {
    this.ops.push(['put', key]);
    if (this.failPut) throw new Error('r2 put down');
    const cm = opts.customMetadata || {};
    let size = 0;
    for (const [k, v] of Object.entries(cm)) {
      if (typeof v !== 'string') throw new TypeError('customMetadata 값은 글이어야 함: ' + k);
      size += new TextEncoder().encode(k + v).length;
    }
    if (size > 2048) throw new Error('customMetadata 2KB 초과');
    this.map.set(key, { bytes: toBytes(value), customMetadata: { ...cm }, httpMetadata: { ...(opts.httpMetadata || {}) }, uploaded: new Date() });
    return this.obj(key, this.map.get(key), false);
  }
  async delete(keys) {
    for (const k of [].concat(keys)) {
      this.ops.push(['delete', k]);
      this.map.delete(k);
    }
  }
  async list({ prefix = '', cursor, limit = 1000, include = [] } = {}) {
    this.ops.push(['list', prefix]);
    if (this.failList) throw new Error('r2 list down');
    const all = [...this.map.keys()].filter((k) => k.startsWith(prefix)).sort();
    const start = cursor ? Number(cursor) : 0;
    const page = all.slice(start, start + limit);
    const truncated = start + limit < all.length;
    const objects = page.map((k) => {
      const o = this.obj(k, this.map.get(k), false);
      if (!include.includes('customMetadata')) delete o.customMetadata;
      if (!include.includes('httpMetadata')) delete o.httpMetadata;
      return o;
    });
    return { objects, truncated, ...(truncated ? { cursor: String(start + limit) } : {}), delimitedPrefixes: [] };
  }
  keys() {
    return [...this.map.keys()].sort();
  }
}
