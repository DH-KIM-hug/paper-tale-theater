"""Compile the vector lettering. Does not modify production artwork."""
import json
from pathlib import Path
import subprocess
import argparse
import importlib
import re
from xml.etree import ElementTree as ET

import lettering as lt
from lettering import DEST, PROJECT, USED

def catalogue():
    code = """
    const books = Function(require('fs').readFileSync('tales/catalog.js','utf8')+';return TALES')()
    process.stdout.write(JSON.stringify(books.filter(b=>b.ready).map(({id,title,en,origin,also},i)=>
        ({id,n:i+1,title,english:en.title,origin,also:also||[]}))))
    """
    live = json.loads(subprocess.check_output(['node', '-e', code], cwd=PROJECT))
    # A separate proof for the owner. Never change the app's filtered catalogue.
    if not any(b['id']=='xmas_tree' for b in live):
        name, english = '산타 할아버지가 선물 준대!', 'Santa Brings Presents!'
        voice = (PROJECT/'tales/xmas_tree/narration_en.js').read_text()
        assert f'"{name}": "{english}"' in voice
        live.append(dict(id='xmas_tree', n=len(live)+1, title=name, english=english,
                         origin='original', also=['christmas'], studyOnly=True))
    return live

def spelling(mark):
    # In the drawing a Korean particle can be a separate, smaller run.
    text = ' '.join(word.text for word in mark.words)
    text = re.sub(r' (와|과|이|을|의)(?= |$)', r'\1', text)
    return text.replace('백설 공주','백설공주').replace(' !','!')


def run(cache):
    lt.CACHE = cache
    sources = {}
    for name in ['fables', 'heritage', 'animals', 'magic', 'palace', 'winter']:
        for key, values in importlib.import_module(name).titles.items():
            assert key not in sources, key
            sources[key] = values
    existing = {
        'patjuk': ([[48.4,3.6,71,39.3],[45.4,3.2,70,22]], '작은 ‘과’ 다음에 호랑이가 성큼 나와요.'),
        'rapunzel': ([[35.2,6.1,47.5,37.5],[39.5,5.5,55.7,26]], '‘라’의 긴 세로획이 감기고 두 받침의 끝이 살짝 들려요.'),
        'red_car': ([[50,3.6,64,35.2],[50,3.6,61,35.6]], '차체의 빨간색을 한 단어에만 담고, 둥근 세 글자가 언덕을 넘어요.')
    }
    live = catalogue()
    ids = {b['id'] for b in live}
    assert len(ids) == len(live)
    assert not set(sources).intersection(existing)
    assert set(sources).union(existing) == ids, 'Check the current catalogue against the proof set'
    output=DEST/'letters'
    output.mkdir(exist_ok=True)
    result = []
    for book in live:
        key = book['id']
        if key in existing:
            box, idea = existing[key]
            for lang, suffix in [('title',''),('english','_en')]:
                for mono in ('','_solid'):
                    file = DEST.parent/'cover-study'/'letters'/(key+suffix+mono+'.svg')
                    label = ET.parse(file).getroot().get('aria-label')
                    assert label == book[lang], (file, label, book[lang])
            result.append(dict(**book,place=box,idea=idea,sample=True))
            continue
        idea, ko, en = sources[key]
        for mark, label, suffix in [(ko,book['title'],''),(en,book['english'],'_en')]:
            assert spelling(mark) == label, (key, label, spelling(mark))
            for mono in (False,True):
                text = lt.svg(label,mark,mono)
                ET.fromstring(text)
                (output/(key+suffix+('_solid' if mono else '')+'.svg')).write_text(text)
        result.append(dict(**book,place=[ko.box,en.box],idea=idea))
    data = json.dumps(result, ensure_ascii=False, indent=2)
    (DEST/'books.js').write_text('window.proofBooks = '+data+';\n')
    print(len(sources),'new pairs,',len(result),'books and',len(USED),'base faces')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('fonts',type=Path)
    opt=parser.parse_args()
    run(opt.fonts.resolve())
