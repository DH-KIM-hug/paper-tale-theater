#!/usr/bin/env python3
"""크리스마스 전날 밤 큰 이불(nb_quilt_cover, nb_quilt_back) 후처리(2026-12-05).
초록 바탕 PNG → 오리기(chromakey --nogreen) → 둘레 1px 깎기 → 보라·금색을 기존 누운 그림(nb_mom_sleep 등) 이불 색에 맞춤(결은 그대로, 채널 배율) → 폭 900 webp.
보라 이불은 마젠타 바탕에서 가장자리가 반투명해져 초록 바탕으로 뽑았다.
  ~/.venvs/paper-tale/bin/python tools/app/gen/post_quilt_nb.py nb_quilt_cover nb_quilt_back"""
import sys, subprocess
import numpy as np
from PIL import Image
import os
G = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')) + '/'
PY = sys.executable
def masks(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    pur = (r > g + 40) & (b > g + 30) & (a[..., 3] > 250)
    gold = (r > 180) & (g > 120) & (b < 120) & (a[..., 3] > 250)
    return pur, gold
# 기준: 누운 엄마·아빠·일어난 아빠 그림의 이불 색 평균
ref = {'pur': [], 'gold': []}
for n in ('nb_mom_sleep', 'nb_dad_sleep', 'nb_dad_wake'):
    a = np.asarray(Image.open(G + 'assets/v3w/' + n + '.webp').convert('RGBA'))
    p, gd = masks(a); ref['pur'].append(a[p][:, :3].mean(0)); ref['gold'].append(a[gd][:, :3].mean(0))
REF = {k: np.mean(v, 0) for k, v in ref.items()}
print('기준 보라', REF['pur'].round(1), '금색', REF['gold'].round(1))
for i in sys.argv[1:]:
    src = G + f'assets/raw/restyle/night_before/{i}.png'; key = G + f'assets/raw/restyle/night_before_key/{i}.png'; os.makedirs(os.path.dirname(key), exist_ok=True)
    subprocess.run([PY, G + 'tools/gpu_night/chromakey.py', src, key, '0', '--nogreen'], check=True)
    im = Image.open(key).convert('RGBA')
    # 크로마 둘레 1px 띠(반투명 잿빛)를 깎는다: 이불 끝에 흰·회색 테두리가 남지 않게(2026-12-05 앞 작업의 '흰 얼룩 테두리' 재발 방지)
    from PIL import ImageFilter
    al = im.getchannel('A'); al = al.point(lambda v: 255 if v >= 250 else 0).filter(ImageFilter.MinFilter(3)); im.putalpha(al)
    a = np.asarray(im).astype(float)
    p, gd = masks(a.astype(np.uint8))
    rest = (a[..., 3] > 0) & ~gd   # 금색이 아닌 곳(보라 + 경계 그림자)은 모두 보라 배율
    for m, mm, k in ((p, rest, 'pur'), (gd, gd, 'gold')):
        cur = a[m][:, :3].mean(0); s = REF[k] / cur; m = mm
        sub = a[..., :3]; sub[m] = np.clip(sub[m] * s, 0, 255)
        print(i, k, '전', cur.round(1), '배율', s.round(3))
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]))   # 남은 초록 기운(크로마 찌꺼기) 빼기: 이불에는 초록이 없다
    out = Image.fromarray(a.astype(np.uint8))
    sc = 900 / out.width
    out = out.resize((900, round(out.height * sc)), Image.LANCZOS)
    out.save(G + f'assets/v3w/{i}.webp', quality=88, method=6)
    print('ok', i, out.size, 'ar', round(out.width / out.height, 4))
