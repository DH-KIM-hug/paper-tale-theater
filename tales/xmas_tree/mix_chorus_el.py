"""gen_tale.py(놀이·읽기 두 언어)와 gen_look.py 뒤에 실행. 7장 끝말을 두 목소리로 맞춘다."""
from hashlib import sha1
import json
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
KEY = '선물 준대!'


def together(child, baby):
    """앞 무음을 맞추고 아가 목소리를 30 ms 늦춘다. 같은 -2반음 완성본을 다시 쓴다."""
    stem = sha1(f'{child}|{baby}|30ms'.encode()).hexdigest()[:10]
    rel = Path(child).parent / 'chorus' / f'child_{stem}.mp3'
    out = ROOT / rel
    out.parent.mkdir(exist_ok=True)
    trim = 'aresample=44100,silenceremove=start_periods=1:start_threshold=-44dB:start_silence=0.06'
    graph = (f'[0:a]{trim}[a];[1:a]{trim},adelay=30:all=1[b];'
             "[a][b]amix=inputs=2:duration=longest:weights='0.8 0.64':normalize=0,"
             'alimiter=limit=0.89:level=0:latency=1[out]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ROOT / child, '-i', ROOT / baby,
                    '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    return rel.as_posix()


def main():
    specpath = HERE / 'voice_script_el.json'
    spec = json.loads(specpath.read_text())
    sources = spec.setdefault('chorus', {})
    girl = HERE / 'narration_el_look_Bg.js'
    looks = girl.read_text()
    pair = json.loads(re.search(r'\{ Bg: (\{.*?\n\}) \}\);', looks, re.S)[1])
    for lang, suffix in [('ko', ''), ('en', '_en')]:
        game = HERE / f'narration_el{suffix}.js'
        read = HERE / f'read_narration_el{suffix}.js'
        text = game.read_text()
        clips = json.loads(re.search(r'Object.assign\(NARRATION_CLIPS\w*, (\{.*?\n\})\);', text, re.S)[1])
        baby = re.search(r'"xt_together": "(.*?)"', text)[1]
        for look, value in [('b', clips[KEY]), ('g', pair[lang][KEY])]:
            old = value if lang == 'ko' else value['c']
            key = lang + '_' + look
            if '/chorus/' not in old:
                sources[key] = old
            child = sources[key]
            mixed = together(child, baby)
            if look == 'b':
                for file in (game, read):
                    s = file.read_text()
                    assert old in s or child in s or mixed in s, file
                    file.write_text(s.replace(old, mixed).replace(child, mixed))
            else:
                looks = looks.replace(old, mixed)
            print(key, mixed)
    girl.write_text(looks)
    specpath.write_text(json.dumps(spec, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
