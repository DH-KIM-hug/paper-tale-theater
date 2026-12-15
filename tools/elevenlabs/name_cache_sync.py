"""이름 녹음 재사용 저장소 정리(2026-12-15, 서버 server/src/name_cache.js).
서버는 새로 만든 이름 녹음을 R2 new/ 에 넣고, 다른 집에는 ok/ 에 있는 것만 다시 준다. 이 도구가 하루 한 번:
  1) 관리 엔드포인트로 new/ 목록을 받아 녹음과 메타데이터를 ~/.paper-tale/name_library/<언어>/<키>.mp3(.json) 에 백업하고
  2) 말 되풀이·내용 검사(asrcheck.check: whisper 받아쓰기 + 무음으로 나눈 조각별 되풀이 + 기대 길이 1.7배)를 돌려
  3) 통과하면 서버에서 ok/ 로 올리고, 걸리면 서버 new/ 에서 지우고 로컬 파일을 name_library/_rej/<언어>/ 로 옮긴다.
  검사를 못 하면(whisper 없음, 오류) 아무것도 바꾸지 않고 다음 날 다시 본다.

실행:  ~/.venvs/paper-tale/bin/python tools/elevenlabs/name_cache_sync.py [--dry-run] [--limit N] [--base URL]
  --dry-run  받기와 검사만 하고 서버(올리기·지우기)와 로컬 파일 옮기기는 하지 않는다.
토큰: ~/.config/paper-tale/name_cache_token (서버 비밀값 NAME_CACHE_ADMIN_TOKEN 과 같은 값, 파일 권한 600). 화면·로그에 찍지 않는다.
서버 주소: --base, 환경 변수 PAPERTALE_API_BASE, 없으면 tools/app/server.env 의 PAPERTALE_API_BASE.
launchd 예시: tools/elevenlabs/com.papertale.name-cache-sync.plist (설치는 직접)."""
import argparse, base64, json, os, shutil, sys, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TOKEN_PATH = os.path.expanduser('~/.config/paper-tale/name_cache_token')
LIB = os.path.expanduser('~/.paper-tale/name_library')
UA = 'paper-tale-name-cache-sync/1'
LANGS = ('ko', 'en')


def base_url(arg):
    if arg: return arg.rstrip('/')
    if os.environ.get('PAPERTALE_API_BASE'): return os.environ['PAPERTALE_API_BASE'].rstrip('/')
    env = os.path.join(ROOT, 'tools', 'app', 'server.env')
    with open(env, encoding='utf-8') as f:
        for ln in f:
            ln = ln.strip()
            if ln.startswith('PAPERTALE_API_BASE='):
                v = ln.split('=', 1)[1].strip()
                if v: return v.rstrip('/')
    sys.exit('서버 주소를 찾지 못함: --base 또는 tools/app/server.env 의 PAPERTALE_API_BASE')


def read_token(path):
    try:
        with open(path, encoding='utf-8') as f: t = f.read().strip()
    except OSError:
        sys.exit(f'토큰 파일이 없음: {path}')
    if len(t) < 32: sys.exit(f'토큰 파일 값이 너무 짧음(32자 이상): {path}')
    return t


class Api:
    def __init__(self, base, token):
        self.base, self._token = base, token

    def call(self, method, path, query=None):
        url = self.base + '/v1/admin/namecache/' + path + ('?' + urllib.parse.urlencode(query) if query else '')
        req = urllib.request.Request(url, method=method, headers={'authorization': 'Bearer ' + self._token, 'user-agent': UA})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    return r.status, dict(r.headers), r.read()
            except urllib.error.HTTPError as e:   # 상태만 알린다(요청 머리글·토큰은 찍지 않음)
                if e.code >= 500 and attempt < 2: time.sleep(2 * (attempt + 1)); continue
                return e.code, dict(e.headers or {}), e.read()
            except urllib.error.URLError as e:
                if attempt < 2: time.sleep(2 * (attempt + 1)); continue
                raise RuntimeError(f'서버 연결 실패: {e.reason}') from None

    def json(self, method, path, query=None):
        st, _, body = self.call(method, path, query)
        if st != 200: raise RuntimeError(f'{method} {path} → {st}')
        return json.loads(body)

    def list_new(self):
        cur = None
        while True:
            q = {'prefix': 'new', 'limit': '500'}
            if cur: q['cursor'] = cur
            r = self.json('GET', 'list', q)
            yield from r['items']
            if not r.get('truncated') or not r.get('cursor'): return
            cur = r['cursor']

    def get(self, key):
        st, h, body = self.call('GET', 'item', {'key': f'new/{key}.mp3'})
        if st == 404: return None, None
        if st != 200: raise RuntimeError(f'받기 {key[:12]} → {st}')
        hm = {k.lower(): v for k, v in h.items()}.get('x-name-cache-meta', '')
        meta = json.loads(base64.urlsafe_b64decode(hm + '=' * (-len(hm) % 4)).decode('utf-8')) if hm else {}
        return body, meta

    def promote(self, key):
        return self.json('POST', 'promote', {'key': key})

    def delete_new(self, key):
        return self.json('DELETE', 'item', {'key': f'new/{key}.mp3'})


def move_rej(lib, lang, key, why):
    src = os.path.join(lib, lang)
    dst = os.path.join(lib, '_rej', lang)
    os.makedirs(dst, exist_ok=True)
    for ext in ('.mp3', '.json'):
        p = os.path.join(src, key + ext)
        if os.path.exists(p): shutil.move(p, os.path.join(dst, key + ext))
    jp = os.path.join(dst, key + '.json')
    try:
        with open(jp, encoding='utf-8') as f: m = json.load(f)
        m['rejected'] = time.strftime('%Y-%m-%d'); m['why'] = why
        with open(jp, 'w', encoding='utf-8') as f: json.dump(m, f, ensure_ascii=False, indent=1)
    except OSError: pass


def main():
    ap = argparse.ArgumentParser(description='이름 녹음 재사용 저장소: new/ 백업·검사·ok/ 올리기')
    ap.add_argument('--dry-run', action='store_true', help='받기와 검사만, 서버·로컬 옮기기는 하지 않음')
    ap.add_argument('--limit', type=int, default=0, help='이번에 볼 최대 개수(0 = 전부)')
    ap.add_argument('--base', default='', help='서버 주소(기본: tools/app/server.env)')
    ap.add_argument('--lib', default=LIB, help=f'백업 폴더(기본 {LIB})')
    ap.add_argument('--token-file', default=TOKEN_PATH, help=f'토큰 파일(기본 {TOKEN_PATH})')
    a = ap.parse_args()
    sys.path.insert(0, HERE)
    import asrcheck   # 인자를 읽은 뒤에 불러온다(asrcheck 는 --no-asr 를 sys.argv 에서 본다; 이 도구는 검사를 끄지 않는다)

    lib = os.path.expanduser(a.lib)
    api = Api(base_url(a.base), read_token(os.path.expanduser(a.token_file)))
    print(f'[이름 녹음 저장소] {api.base}' + (' (dry-run: 서버·로컬 옮기기 없음)' if a.dry_run else ''), flush=True)
    n = {'ok': 0, 'rej': 0, 'skip': 0}
    try:
        items = list(api.list_new())   # 먼저 목록을 다 받고(올리기·지우기가 목록 커서를 흔들지 않게) 하나씩 본다
    except RuntimeError as e:
        sys.exit(f'목록을 받지 못함: {e} (401 = 토큰이 서버 비밀값과 다름, 404 = 서버에 비밀값·R2 바인딩 없음)')
    if a.limit: items = items[:a.limit]
    print(f'new/ {len(items)}개', flush=True)
    for it in items:
        key, meta0 = it['key'], it.get('meta') or {}
        lang = meta0.get('lang')
        tag = f"{key[:12]} {lang} {meta0.get('tale')}/{meta0.get('line')}#{meta0.get('piece')}"
        if lang not in LANGS or not meta0.get('text'):
            print(f'  건너뜀 {tag}: 메타데이터 부족', flush=True); n['skip'] += 1; continue
        try:
            buf, meta = api.get(key)
        except RuntimeError as e:
            print(f'  건너뜀 {tag}: {e}', flush=True); n['skip'] += 1; continue
        if buf is None:
            print(f'  건너뜀 {tag}: 서버에 없음(이미 처리됨)', flush=True); n['skip'] += 1; continue
        meta = {**meta0, **(meta or {}), 'key': key, 'size': len(buf), 'uploaded': it.get('uploaded')}
        d = os.path.join(lib, lang); os.makedirs(d, exist_ok=True)
        mp3 = os.path.join(d, key + '.mp3')   # 영어는 경로에 /en/ 이 들어가 asrcheck 가 한국어 섞임 검사도 한다
        with open(mp3, 'wb') as f: f.write(buf)
        with open(os.path.join(d, key + '.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False, indent=1)
        try:
            r = asrcheck.check(mp3, meta['text'], lang)
        except Exception as e:
            print(f'  건너뜀 {tag}: 검사 오류 {type(e).__name__}', flush=True); n['skip'] += 1; continue
        if r is None:
            print('검사 도구(mlx_whisper)가 없어 멈춤. 서버는 바꾸지 않았다. ~/.venvs/paper-tale/bin/python 으로 실행했는지 확인', flush=True)
            sys.exit(2)
        ok, why, _ = r
        if ok:
            if not a.dry_run:
                try: api.promote(key)
                except RuntimeError as e: print(f'  올리기 실패 {tag}: {e}', flush=True); n['skip'] += 1; continue
            print(f'  통과 {tag}' + ('' if not a.dry_run else ' (올리지 않음)'), flush=True); n['ok'] += 1
        else:
            if not a.dry_run:
                try: api.delete_new(key)
                except RuntimeError as e: print(f'  지우기 실패 {tag}: {e}', flush=True); n['skip'] += 1; continue
                move_rej(lib, lang, key, why)
            print(f'  탈락 {tag}: {", ".join(why)}' + ('' if not a.dry_run else ' (지우지 않음)'), flush=True); n['rej'] += 1
    print(f"끝: 통과 {n['ok']}, 탈락 {n['rej']}, 건너뜀 {n['skip']}", flush=True)


if __name__ == '__main__':
    main()
