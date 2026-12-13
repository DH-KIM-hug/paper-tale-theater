"""동화 한 편의 내레이션을 ElevenLabs로 배역별 생성한다 (tools/typecast/gen_tale.py 와 같은 사용법·출력 모양).
  python3 tools/elevenlabs/gen_tale.py <tale>              # tales/<tale>/voice_script_el.json → audio/el/<tale>/*.mp3 + tales/<tale>/narration_el.js
  python3 tools/elevenlabs/gen_tale.py <tale> --lang en    # tales/<tale>/voice_script_en.json 의 영어 줄 + voice_script_el.json 의 목소리
                                                           #   → audio/el/<tale>/en/*.mp3 + tales/<tale>/narration_el_en.js
  --read                                                   # 읽어 주기 모드: tales/<tale>/read_script_el.json(en 은 read_script_en.json) 의 모든 줄 → 같은 규칙으로 생성,
                                                           #   맵은 tales/<tale>/read_narration_el.js / read_narration_el_en.js (기존 클립 정리·덮어쓰기 없음)
  옵션: --model eleven_v4 (기본 eleven_v3, 환경변수 EL_MODEL 도 가능; 클립 이름에 모델이 섞여 모델을 바꾸면 새로 만든다), --redo (전부 다시), --dry (글자 수만 셈), --max-chars N (이번 실행에서 새로 만들 글자 수 상한; 넘는 줄은 건너뜀)
voice_script_el.json 은 voice_script.json 과 같은 모양이고 voices 의 값이 ElevenLabs voice_id.
출력 js 는 이미 불러온 Typecast 쪽 상수에 Object.assign 으로 덮어쓴다 (const 라서 다시 선언할 수 없다).
  만들지 못한 줄은 덮어쓰지 않으므로 Typecast 클립이 그대로 쓰인다.
감정: eleven_v3 면 happy→[cheerful] sad→[sad] angry→[angry] whisper→[whispers] toneup→[excited] tonedown→[calm] 태그를 보낼 글 앞에 붙인다.
API 키는 ~/.config/elevenlabs/key (저장소에 두지 않음)."""
from polish import polish  # 저장 직후 다듬기(polish.py)
import asrcheck  # 저장 직후 받아쓰기 검사(되풀이 녹음 걸러냄, --no-asr 로 끔)
import json, os, re, sys, time, hashlib, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KEY = open(os.path.expanduser('~/.config/elevenlabs/key')).read().strip()
MODEL = 'eleven_v3'
TAG = {'happy': '[cheerful] ', 'sad': '[sad] ', 'angry': '[angry] ', 'whisper': '[whispers] ', 'toneup': '[excited] ', 'tonedown': '[calm] '}
SETTINGS = {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.3}

def tagged(text, emo, model=None):
    model = model or MODEL
    if not model.startswith('eleven_v') or model == 'eleven_multilingual_v2' or not emo: return text
    return TAG.get(emo.partition(':')[0], '') + text

def pitch_shift(path, st):
    """녹음 파일의 음 높이를 반음 단위로 바꾸고 길이는 그대로 둔다(pitch_look.py 와 같은 asetrate+atempo 방식, 128k mono). 음수 = 낮춤."""
    import subprocess
    r = 2 ** (st / 12); tmp = path + '.pitch.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-af', f'asetrate=44100*{r:.8f},aresample=44100,atempo={1 / r:.8f}', '-ac', '1', '-ar', '44100', '-b:a', '128k', tmp], check=True)
    os.replace(tmp, path)

def tts(path, voice, text, model=None, settings=None, pitch=0):
    body = {'text': text, 'model_id': model or MODEL, 'voice_settings': {**SETTINGS, **(settings or {})}}
    def once():
        for attempt in range(6):
            r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', json.dumps(body).encode(),
                                       {'xi-api-key': KEY, 'Content-Type': 'application/json'})
            try:
                data = urllib.request.urlopen(r, timeout=120).read(); open(path, 'wb').write(data); polish(path)
                if pitch: pitch_shift(path, pitch)  # 배역 pitch(반음, voice_script_el.json 의 "pitch")는 polish 뒤·받아쓰기 검사 앞에 적용(2026-12-14)
                return  # 실패하면 빈 파일을 남기지 않게 받은 뒤에 쓴다
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503) and attempt < 5: time.sleep(3 * (attempt + 1)); continue
                raise
    return asrcheck.guarded(once, path, text, 'en' if '/en/' in path else None)  # False = 되풀이 의심으로 끝까지 걸려 파일을 쓰지 않음

def main():
    global MODEL
    MODEL = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else os.environ.get('EL_MODEL', MODEL)
    tale = sys.argv[1]; redo = '--redo' in sys.argv; dry = '--dry' in sys.argv
    en = '--lang' in sys.argv and sys.argv[sys.argv.index('--lang') + 1] == 'en'
    cap = int(sys.argv[sys.argv.index('--max-chars') + 1]) if '--max-chars' in sys.argv else 10**9
    td = os.path.join(ROOT, 'tales', tale)
    read = '--read' in sys.argv
    def flat(f):  # 읽기 대본: 장면별 줄을 한 목록으로
        d = json.load(open(os.path.join(td, f))); d['lines'] = [l for sc in d['scenes'] for l in sc['lines'] if l.get('src') != 'chorus' and not l.get('voice')]; return d  # src: chorus 는 mix_chorus_el.py 가 겹쳐 만든 합창 클립을 쓰므로 여기서 만들지 않는다
    spec = flat('read_script_en.json' if en else 'read_script_el.json') if read else json.load(open(os.path.join(td, 'voice_script_en.json' if en else 'voice_script_el.json')))
    EL = json.load(open(os.path.join(td, 'voice_script_el.json')))
    if read: EL = {**EL, 'lines': flat('read_script_el.json')['lines'], 'extra': {}}  # 영어 연기 지시는 읽기 한국어 대본에서
    V = {**EL['voices'], **((EL.get('voices_en') or {}) if en else {})}; MODELS = EL.get('models') or {}; SET = EL.get('settings') or {}; PITCH = EL.get('pitch_en' if en else 'pitch') or {}; USE_DIR = EL.get('use_dir')  # None 이면 모든 배역
    FEAR = json.load(open(os.path.join(ROOT, 'tools', 'elevenlabs', 'fear_lines.json'))).get(tale, {}) if os.path.exists(os.path.join(ROOT, 'tools', 'elevenlabs', 'fear_lines.json')) else {}  # {보낼 글: stability} 무서운 대사 연기(2026-12-13)
    ONLY = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None  # 시범: 줄 번호(L1.1, Xcut_bam.0)만 만든다
    for r in V: assert r.isalpha() and r.islower(), f'배역 이름은 영어 소문자만: {r}'
    sub = 'en/' if en else ''
    outdir = os.path.join(ROOT, 'audio', 'el', tale, *(['en'] if en else [])); os.makedirs(outdir, exist_ok=True)
    chars, made, errs, skipped = 0, 0, 0, 0
    TCF = os.path.join(ROOT, ('tales/patjuk/narration_en.js' if en else 'narration_tc.js') if tale == 'patjuk' else f'tales/{tale}/' + ('narration_en.js' if en else 'narration.js'))  # voices 값이 'tc' 인 배역은 Typecast 클립을 그대로 쓴다
    TC = {}
    if any(v == 'tc' for v in V.values()) and os.path.exists(TCF):
        src = open(TCF).read()
        for nm in ('NARRATION_CLIPS', 'VOICE_LINES'):
            m = re.search(r'const ' + nm + (r'_EN' if en else '') + r' = (\{\}|\{.*?\n\});', src, re.S)
            if m: TC[nm] = {k: (v['c'] if isinstance(v, dict) else v) for k, v in json.loads(m.group(1)).items()}  # 영어 쪽은 {t, c} 모양
    def tc_url(group, key, si, role):
        v = (TC.get(group) or {}).get(key)
        v = [v] if isinstance(v, str) else v
        if v and si < len(v) and os.path.basename(v[si]).startswith(role + '_'): return v[si]
        return None
    def clip(role, text, emo, dr=None, sid=None, tcu=None):
        nonlocal chars, made, errs
        if V[role] == 'tc':
            if not tcu: errs += 1; print('ERR tc 클립 없음', role, text)
            return tcu
        M = MODELS.get(role, MODEL)  # 배역별 모델 (voice_script_el.json 의 "models")
        if USE_DIR is not None and role not in USE_DIR: dr = None
        ST = SET.get(role)  # 배역별 voice_settings (예: 호랑이·할멈은 stability 를 낮춰 표정을 크게)
        sent = dr[1:] if dr and dr.startswith('=') else (dr + ' ' + text) if dr else tagged(text, emo, M)  # '=' 로 시작하는 dir 은 중간 태그까지 담은 보낼 글 전체. dir(연기 지시 태그)이 있으면 감정 프리셋 태그 대신 쓴다
        if ONLY and sid not in ONLY: return None
        h = hashlib.md5((f'{V[role]}|{M}|{sent}' + (f'|{json.dumps(ST, sort_keys=True)}' if ST else '') + (f'|pitch{PITCH[role]}' if PITCH.get(role) else '')).encode()).hexdigest()[:10]
        rel = f'audio/el/{tale}/{sub}{role}_{h}.mp3'
        path = os.path.join(ROOT, rel)
        # 영어 녹음: 한국어 대본에서 가져온 연기 지시 속 한국어 낱말('a pause after 유니콘은')은 ElevenLabs 가 그대로 읽는다(2026-11-25 받아쓰기) → 보낼 때 뺀다.
        #   클립 이름(해시)은 예전처럼 뺀기 전 글로 만들어 경로와 맵을 그대로 둔다. 보낼 글에 한글이 남으면 asrcheck.guarded 가 녹음 전에 멈춘다.
        api = asrcheck.en_sent(sent) if en else sent
        ST_SEND = {**(ST or {}), 'stability': FEAR[sent]} if sent in FEAR else ST  # 무서운 대사(fear_lines.json)는 보낼 때만 stability 를 낮춘다. 해시(클립 이름)는 배역 설정 그대로
        if redo or not os.path.exists(path):
            if chars + len(api) > cap: return None
            chars += len(api)
            if not dry:
                try:
                    if not tts(path, V[role], api, M, ST_SEND, PITCH.get(role, 0)): errs += 1; chars -= len(api); print('SUSPECT', role, text, flush=True); return None
                    made += 1; print('ok', role, api, flush=True)
                except urllib.error.HTTPError as e:
                    errs += 1; chars -= len(api); print('ERR', e.code, e.read()[:200], role, text, flush=True); return None
            else: print('NEED', rel, '|', text, flush=True)  # --dry: 새로 만들어야 할 클립 경로 (trim_line.py 가 이 경로에 잘라 낸 녹음을 둔다)
        return rel
    def lead(dr):  # '=' 전체 글 방향에서 맨 앞 태그만 (영어는 한국어 글을 못 쓰니)
        if not dr: return None
        if not dr.startswith('='): return dr
        m = re.match(r'=\s*((?:\[[^\]]*\]\s*)+)', dr)
        return m.group(1).strip() if m else None
    def en_dir(elsegs, role, si):  # 영어 줄의 연기 지시: 한국어 줄 같은 번호(같은 배역) → 없으면 그 줄의 같은 배역 첫 번째
        if not elsegs: return None
        if si < len(elsegs) and elsegs[si][0] == role: c = elsegs[si]
        else: c = next((x for x in elsegs if x[0] == role), None)
        return lead(c[3]) if c and len(c) > 3 else None
    ELL = {l['text']: l['segs'] for l in EL['lines'] if l.get('segs')}
    # 이름 조각 + 고정 조각으로 나눠 녹음한 줄(name_split, tools/elevenlabs/gen_name_split.py)은 여기서 만들지 않고 지금 맵 값을 그대로 둔다
    mapf = os.path.join(td, ('read_' if read else '') + ('narration_el_en.js' if en else 'narration_el.js'))
    m0 = re.search(r'Object\.assign\(NARRATION_CLIPS(?:_EN)?, (\{.*?\n\})\);', open(mapf).read(), re.S) if os.path.exists(mapf) else None
    OLDMAP = json.loads(m0.group(1)) if m0 else {}
    clips, seen = {}, set()
    for ni, ln in enumerate(spec['lines']):
        text = ln['text']
        if text in seen: continue
        seen.add(text)
        if ln.get('name_split'):
            if text in OLDMAP: clips[text] = OLDMAP[text]
            else: errs += 1; print('ERR 이름 조각 줄이 맵에 없음(gen_name_split.py apply 먼저)', text)
            continue
        shown = ln['en'] if en else text
        segs = [s + [None] * (4 - len(s)) for s in ln.get('segs') or [['nar', shown]]]
        if en: segs = [[role, s, emo, dr if dr and dr.startswith('=') else en_dir(ELL.get(text), role, si)] for si, (role, s, emo, dr) in enumerate(segs)]  # 영어 대본 줄에 '=' 로 시작하는 구절별 연기 지시가 있으면 그것을 그대로 쓴다(2026-12-13 무서운 대사)
        urls = [clip(role, s, emo, dr, f'L{ni}.{si}', tc_url('NARRATION_CLIPS', text, si, role)) for si, (role, s, emo, dr) in enumerate(segs)]
        if not all(urls): skipped += 1; continue  # 일부만 만들어진 줄은 통째로 Typecast 에 맡김
        u = urls[0] if len(urls) == 1 else urls
        clips[text] = {'t': shown, 'c': u} if en else u
    voice = {}
    for key, segs in (spec.get('extra') or {}).items():
        eld = (EL.get('extra') or {}).get(key)
        urls = [clip(s[0], s[1], s[2] if len(s) > 2 else None, en_dir(eld, s[0], si) if en else (s[3] if len(s) > 3 else None), f'X{key}.{si}', tc_url('VOICE_LINES', key, si, s[0])) for si, s in enumerate(segs)]
        if not all(urls): skipped += 1; continue
        voice[key] = urls[0] if len(urls) == 1 else urls
    if ONLY: print('시범', made, '개,', chars, '자'); asrcheck.report(); return
    if dry:
        print('새로 만들 글자 수:', chars, '/ 건너뛸 줄:', skipped); asrcheck.describe(); return
    sfx = '_EN' if en else ''
    with open(os.path.join(td, ('read_' if read else '') + ('narration_el_en.js' if en else 'narration_el.js')), 'w') as f:
        f.write(f'/* {tale} — ElevenLabs 배역 내레이션{" (영어)" if en else ""} (tools/elevenlabs/gen_tale.py 가 생성, 손으로 고치지 말 것). Typecast 쪽 상수에 덮어쓴다; 여기 없는 줄은 Typecast 클립 */\n')
        f.write(f'Object.assign(NARRATION_CLIPS{sfx}, ' + json.dumps(clips, ensure_ascii=False, indent=1) + ');\n')
        f.write(f'Object.assign(VOICE_LINES{sfx}, ' + json.dumps(voice, ensure_ascii=False, indent=1) + ');\n')
    def urls_of(v):
        v = v['c'] if isinstance(v, dict) else v
        return [v] if isinstance(v, str) else v
    used = {u for v in list(clips.values()) + list(voice.values()) for u in urls_of(v)}
    for fn in ([] if read or '--keep' in sys.argv else os.listdir(outdir)):  # --keep: 옛 클립을 지우지 않는다
        fp = os.path.join(outdir, fn)
        if fn.partition('_')[0] in MODELS: continue  # 모델을 따로 쓰는 배역은 비교용으로 옛 클립을 남긴다
        if os.path.isfile(fp) and f'audio/el/{tale}/{sub}{fn}' not in used: os.remove(fp)
    print(f'{tale}: 새로 {made}개, {chars}자, 오류 {errs}, 문장 {len(clips)}, 소리 대사 {len(voice)}, 건너뜀 {skipped}')
    asrcheck.report()

main()
