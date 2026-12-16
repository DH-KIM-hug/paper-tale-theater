"""홈 화면에서 읽는 문구(태그 칩, 동화 제목, 안내)를 ElevenLabs 한 목소리로 만든다.
  python3 tools/elevenlabs/gen_home.py [--dry]
  → audio/el/home/*.mp3 (한국어), audio/el/home/en/*.mp3 (영어), home_narration_el.js
홈은 narration_tc.js 를 부르지 않으므로 출력 js 가 NARRATION_CLIPS / NARRATION_CLIPS_EN 를 직접 선언한다.
영어 키도 한국어 문구(home.js 가 넘기는 글)다. 값은 {t: 영어 글, c: 클립}.
모델 eleven_v4, 목소리 Lily. 있는 클립은 건너뛴다. API 키는 ~/.config/elevenlabs/key (출력하지 않음)."""
from polish import polish  # 저장 직후 다듬기(polish.py)
import asrcheck  # 저장 직후 받아쓰기 검사(--no-asr 로 끔)
import json, os, re, sys, time, hashlib, subprocess, urllib.request, urllib.error
KEY = open(os.path.expanduser('~/.config/elevenlabs/key')).read().strip()
def tts(path, voice, text, model, settings):  # gen_tale.py 의 tts 와 같다 (gen_tale 은 import 하면 바로 실행돼서 복사)
    body = {'text': text, 'model_id': model, 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.3, **settings}}
    def once():
        for attempt in range(6):
            r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', json.dumps(body).encode(), {'xi-api-key': KEY, 'Content-Type': 'application/json'})
            try:
                data = urllib.request.urlopen(r, timeout=120).read(); open(path, 'wb').write(data); polish(path); return
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503) and attempt < 5: time.sleep(3 * (attempt + 1)); continue
                raise
    return asrcheck.guarded(once, path, text, 'en' if '/en/' in path else None)  # False = 되풀이 의심, 파일 없음
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL = 'eleven_v4'
VOICE = 'pFZP5JQG7iQjIQuC4Bku'  # Lily
SET = {'stability': 0.45, 'style': 0.35}
TAG = '[cheerful, clear, warm] '
SOON = lambda t: f'{t}. 곧 열려요.'
TAGS = {  # 한국어 say → 영어
  '이솝 우화': "Aesop's fables", '한국 전래동화': 'Korean folktales', '외국 전래동화': 'World folktales',
  '창작 동화': 'Original tales', '공주 동화': 'Princess tales',
  '수 세기': 'Counting', '크기 비교': 'Comparing sizes', '순서': 'Order', '분류하기': 'Sorting',
  '관찰하고 차이 찾기': 'Spot the difference', '소리 듣기': 'Listening to sounds', '모양 맞추기': 'Matching shapes',
  '날씨와 계절': 'Weather and seasons', '마음과 배려': 'Heart and kindness', '위치말': 'Position words',
  '이야기 전체': 'All tales', '배우는 것 전체': 'All skills', '모든 동화가 열렸어요!': 'All tales are unlocked!', '자동 재생': 'Auto play', '읽어 주기': 'Read to me',
}

ALIAS = {'콩쥐팥쥐': 'Kongjwi and Patjwi'}

STAGE = {  # 스티커북 '내 무대 꾸미기' 안내 (docs/STICKER_STAGE_PLAN.md §6-2)
  '내 무대 꾸미기': 'My stage', '스티커를 끌어다 붙여 봐요': 'Drag a sticker onto the stage',
  '서랍에서 친구를 골라요': 'Pick a friend from the drawer', '배경을 골라요': 'Pick a background',
  '숲': 'Forest', '바다': 'Sea', '밤하늘': 'Night sky', '눈 마을': 'Snow village', '성': 'Castle', '꽃밭': 'Flower meadow',
  '친구 스티커를 더 모으면 열려요': 'Collect more friend stickers to open it', '새 배경이 열렸어요!': 'A new background opened!',
  '무대가 가득 찼어요': 'The stages are full', '처음부터 해요': 'Starting over', '지웠어요': 'Deleted',
}

XMAS = {  # 크리스마스 줄 이름(칩 say)과 크리스마스 동화 제목 (2026-11-28 사용자 결정)
  '크리스마스': 'Christmas', '산타 할아버지가 선물 준대!': 'Santa Brings Presents!',
  '호두까기 인형': 'The Nutcracker', '크리스마스 전날 밤': 'The Night Before Christmas',
  '진저브레드맨': 'The Gingerbread Man', '구두장이와 요정': 'The Elves and the Shoemaker',
}

def tales():
    js = open(os.path.join(ROOT, 'tales/catalog.js')).read() + '\nconsole.log(JSON.stringify(TALES.map(t=>({title:t.title,en:t.en&&t.en.title}))))'
    open('/tmp/_cat.js', 'w').write('const document={},window={},localStorage={getItem(){return null}};\n' + js)
    return json.loads(subprocess.check_output(['node', '/tmp/_cat.js']).decode().strip().splitlines()[-1])

def main():
    dry = '--dry' in sys.argv
    if '--stage' in sys.argv: return stage(dry)
    if '--xmas' in sys.argv: return stage(dry, XMAS)
    items = dict((k, v) for k, v in TAGS.items())
    for t in tales():
        items[t['title']] = t['en']; items[SOON(t['title'])] = f"{t['en']}. Opening soon."
    items.update(ALIAS)  # 동화 시작 화면 제목이 카탈로그와 다르게 적힌 것
    clips, clips_en, chars = {}, {}, 0
    for ko, en in items.items():
        for lang, text in (('ko', ko), ('en', en)):
            sent = TAG + text
            h = hashlib.md5(f'{VOICE}|{MODEL}|{sent}|{SET}'.encode()).hexdigest()[:10]
            rel = f'audio/el/home/{"en/" if lang == "en" else ""}nar_{h}.mp3'
            path = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(path), exist_ok=True)
            if not os.path.exists(path):
                chars += len(sent)
                if dry: print('NEED', text); 
                else:
                    try:
                        if not tts(path, VOICE, sent, MODEL, SET): print('SUSPECT', text); continue
                        print('ok', text, flush=True)
                    except urllib.error.HTTPError as e: print('ERR', e.code, text); continue
            if lang == 'ko': clips[ko] = rel
            else: clips_en[ko] = {'t': en, 'c': rel}
    print('새로 보낸 글자 수:', chars, '/ 클립', len(clips), len(clips_en))
    if dry: asrcheck.describe(); return
    asrcheck.report()
    with open(os.path.join(ROOT, 'home_narration_el.js'), 'w') as f:
        f.write('/* 홈 화면 문구 내레이션 — ElevenLabs (tools/elevenlabs/gen_home.py 가 생성, 손으로 고치지 말 것) */\n')
        f.write('const NARRATION_CLIPS = ' + json.dumps(clips, ensure_ascii=False, indent=1) + ';\n')
        f.write('const NARRATION_CLIPS_EN = ' + json.dumps(clips_en, ensure_ascii=False, indent=1) + ';\n')
def stage(dry, spec=None):
    """--stage: STAGE 줄만(--xmas 는 XMAS 줄만) 녹음해 지금 home_narration_el.js 에 더한다(다른 스크립트가 넣은 줄·옛 클립은 그대로)."""
    out = os.path.join(ROOT, 'home_narration_el.js'); src = open(out).read()
    def obj(name):
        m = re.search(r'const ' + name + r' = (\{.*?\n\});', src, re.S); return json.loads(m.group(1))
    clips, clips_en, chars = obj('NARRATION_CLIPS'), obj('NARRATION_CLIPS_EN'), 0
    for ko, en in (spec or STAGE).items():
        for lang, text in (('ko', ko), ('en', en)):
            sent = TAG + text
            h = hashlib.md5(f'{VOICE}|{MODEL}|{sent}|{SET}'.encode()).hexdigest()[:10]
            rel = f'audio/el/home/{"en/" if lang == "en" else ""}nar_{h}.mp3'
            path = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(path), exist_ok=True)
            if not os.path.exists(path):
                chars += len(sent)
                if dry: print('NEED', text); continue
                try:
                    if not tts(path, VOICE, sent, MODEL, SET): print('SUSPECT', text); continue
                    print('ok', text, flush=True)
                except urllib.error.HTTPError as e: print('ERR', e.code, text); continue
            if lang == 'ko': clips[ko] = rel
            else: clips_en[ko] = {'t': en, 'c': rel}
    print('새로 보낸 글자 수:', chars)
    if dry: return
    with open(out, 'w') as f:
        f.write('/* 홈 화면 문구 내레이션 — ElevenLabs (tools/elevenlabs/gen_home.py 가 생성, 손으로 고치지 말 것) */\n')
        f.write('const NARRATION_CLIPS = ' + json.dumps(clips, ensure_ascii=False, indent=1) + ';\n')
        f.write('const NARRATION_CLIPS_EN = ' + json.dumps(clips_en, ensure_ascii=False, indent=1) + ';\n')
main()
