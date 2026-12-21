"""Prepare the small set of pinned outline sources in a cache outside the app."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
from subprocess import check_output
from urllib.parse import quote


def collect(cache):
    manifest = json.loads(Path(__file__).with_name('fonts.json').read_text())
    url = 'https://raw.githubusercontent.com/google/fonts/' + manifest['revision'] + '/ofl/'
    targets = {}
    for key, face in manifest['faces'].items():
        family = key.split(':')[0]
        targets[family+'/'+face['filename']] = face['sha256']
        targets[family+'/OFL.txt'] = None

    def prepare(relative):
        output = cache / relative
        digest = targets[relative]

        def valid(data):
            if digest:
                return sha256(data).hexdigest() == digest
            return b'SIL OPEN FONT LICENSE' in data.upper()

        if output.is_file() and valid(output.read_bytes()):
            return
        data = check_output(['curl','--fail','--silent','--show-error','--location',
                             '--retry','2','--max-time','120',url+quote(relative)])
        if not valid(data):
            raise ValueError('Check the font source for '+relative)
        output.parent.mkdir(exist_ok=True,parents=True)
        output.write_bytes(data)

    with ThreadPoolExecutor(max_workers=4) as workers:
        list(workers.map(prepare,targets))
    print(len(manifest['faces']), 'verified fonts in', cache)


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('cache',type=Path)
    collect(parser.parse_args().cache.resolve())
