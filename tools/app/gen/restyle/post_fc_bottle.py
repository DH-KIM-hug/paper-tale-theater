#!/usr/bin/env python3
"""빈 유리병(fc_bottle_empty) + 수프 덩어리(fc_soup_block) → 게임용 병 조각들 (모두 같은 캔버스라 같은 BOX 로 겹친다)
  assets/v3w/fc_bottle_glass.webp   빈 유리병(유리 한 장 + 테두리 띠 + 입구 고리 + 리본)
  assets/v3w/fc_bottle_soup{0..3}.webp  병 속 수프 4단계(가득 → 2/3 → 1/3 → 바닥에 조금). 높이선(짙은 주황 띠)이 단계마다 새 높이에
  assets/v3w/fc_bottle_neck.webp    목 앞 조각(테두리 띠·입구 고리·리본은 진하게, 유리 속은 옅게) → 부리·코 위에 덮어 병 속에 들어간 것처럼
  assets/v3w/fc_bottle.webp         유리병 + 가득 찬 수프(카드·잔치·고르기 그릇)
  assets/raw/restyle/fox_crane/fc_bottle_v3.png  위 완성 병을 마젠타 바탕에(restyle.py post 가 다시 만들 수 있게)
같은 단계 정보(입구·목·몸통·높이선 y)를 json 으로 찍는다."""
import sys, os, json, subprocess
import numpy as np
from PIL import Image, ImageFilter
G = '/Users/house_of_4k2b/projects/2026/patjuk-game'
RAW = G + '/assets/raw/restyle/fox_crane/'; V3W = G + '/assets/v3w/'
OUT = G + "/assets/raw/restyle/fox_crane_key/bottle"; os.makedirs(OUT, exist_ok=True)
PY = os.path.expanduser('~/.venvs/paper-tale/bin/python')
def key(src, dst):
    subprocess.run([PY, G + '/tools/gpu_night/chromakey.py', src, dst, '0'], check=True, capture_output=True)
    return Image.open(dst).convert('RGBA')

glass = key(RAW + 'fc_bottle_empty.png', OUT + '/glass_key.png')
soup = key(RAW + 'fc_soup_block.png', OUT + '/soup_key.png')
H = 1000  # 병 높이를 1000px 로 맞춘다(게임 BOX 184.9 → 약 5.4배, 아이패드 레티나에서도 충분)
s = H / glass.height; glass = glass.resize((round(glass.width * s), H), Image.LANCZOS)
g = np.asarray(glass).astype(int); A = g[..., 3]
W = glass.width
# 유리 속: 옅은 민트(밝기 높음, 초록이 빨강보다 큼). 테두리 띠는 더 짙다
r, gg, b = g[..., 0], g[..., 1], g[..., 2]
lum = (r + gg + b) / 3
mint = (A > 200) & (gg > r + 8) & (lum > 195)
# 가장 큰 연결 영역만(입구 고리 속 민트 따위 빼기) — 행마다 가운데에서 이어진 구간
inner = np.zeros_like(mint)
cx = W // 2
for y in range(glass.height):
    row = mint[y]
    if not row[cx]: continue
    L = cx
    while L > 0 and row[L - 1]: L -= 1
    R = cx
    while R < W - 1 and row[R + 1]: R += 1
    inner[y, L:R + 1] = True
ys = np.where(inner.any(1))[0]
widths = inner.sum(1)
body_w = np.percentile(widths[widths > 0], 90)
neck_w = np.median(widths[(widths > 0) & (np.arange(len(widths)) < glass.height * .3)])
body_top = int(ys[np.argmax(widths[ys] >= body_w * .97)])   # 어깨가 끝나고 몸통 폭이 다 된 첫 줄
yy = ys[ys > glass.height * .3]; shoulder_top = int(yy[np.argmax(widths[yy] > neck_w * 1.25)])  # 목이 넓어지기 시작하는 줄
inner_bot = int(ys[-1]); neck_top = int(ys[0])
print('W', W, 'H', glass.height, 'neck_top', neck_top, 'shoulder', shoulder_top, 'body_top', body_top, 'inner_bot', inner_bot, 'body_w', body_w, 'neck_w', neck_w)
# 수프가 앉을 자리: 유리 속을 조금 줄인다(유리 테두리가 수프 둘레에 보이게)
m_in = Image.fromarray((inner * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(17))
mask = np.asarray(m_in) > 0
# 수프 덩어리: 몸통 폭을 덮게 키우고 아래를 몸통 바닥에 맞춘다
sb = soup.getbbox(); soup = soup.crop(sb)
full_level0 = body_top + round((inner_bot - body_top) * .04)
ss = max((body_w + 24) / soup.width, (inner_bot + 8 - full_level0) / (soup.height * .97)); soup = soup.resize((round(soup.width * ss), round(soup.height * ss)), Image.LANCZOS)
sa = np.asarray(soup)
# 덩어리 맨 위 높이선 띠(짙은 주황): 위에서부터 첫 불투명 줄 ~ 띠 두께
strip_h = max(8, round(soup.height * .022))
col0 = (W - soup.width) // 2  # 덩어리가 몸통보다 넓으면 양옆은 유리 밖이라 잘린다
full_level = body_top + round((inner_bot - body_top) * .04)  # 가득 = 어깨 바로 아래
levels = [full_level]
span = inner_bot - full_level
levels += [full_level + round(span * f) for f in (.36, .68, .86)]
canvas_soup = Image.new('RGBA', glass.size, (0, 0, 0, 0))
# 덩어리를 아래(몸통 바닥)에 맞춰 놓되 덩어리가 짧으면 위쪽을 되풀이하지 않고 가득 높이까지 끌어올린다
y_bottom = inner_bot + 6
place_y = y_bottom - soup.height
if place_y > full_level: place_y = full_level  # 덩어리 위가 가득 높이에 닿게(아래는 유리 바닥으로 잘림)
tmp = Image.new('RGBA', (max(W, soup.width) + 20, glass.height + soup.height), (0,0,0,0)); tmp.alpha_composite(soup, (col0 + (tmp.width - W)//2 if col0 < 0 else col0 + 0, max(0, place_y)))
canvas_soup = tmp.crop(((tmp.width - W)//2 if col0 < 0 else 0, 0, ((tmp.width - W)//2 if col0 < 0 else 0) + W, glass.height))
base = np.asarray(canvas_soup).copy()
strip = sa[:strip_h, :, :]  # 높이선 띠
SH = (46, 36, 28)
info = {'W': W, 'H': glass.height, 'neck_top': neck_top, 'shoulder_top': shoulder_top, 'body_top': body_top, 'inner_bot': inner_bot, 'levels': levels, 'mouth_y': 0}
def shadowed(rgba):
    """종이 조각 아래 얕은 웜 그림자(2~3px)"""
    a = rgba[..., 3].astype(float) / 255
    sh = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
    sh = np.roll(np.asarray(sh).astype(float) / 255, (3, 2), (0, 1)) * .42
    out = np.zeros_like(rgba, dtype=float)
    out[..., :3] = SH; out[..., 3] = sh
    fa = a[..., None]
    comp = rgba[..., :3] * fa + out[..., :3] * (1 - fa)
    ca = a + sh * (1 - a)
    res = np.dstack([comp, ca * 255]).clip(0, 255).astype(np.uint8)
    res[..., 3] = np.where(mask_out, res[..., 3], 0)
    return res
mask_out = np.asarray(Image.fromarray((inner * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))) > 0
for i, lv in enumerate(levels):
    st = base.copy()
    st[:lv, :, 3] = 0
    # 높이선 띠를 이 높이에 다시 붙인다(덩어리 위 띠 그대로)
    sl = np.zeros_like(st); h = min(strip_h, st.shape[0] - lv)
    c0 = max(0, col0); sx0 = max(0, -col0); wv = min(W - c0, strip.shape[1] - sx0)
    sl[lv:lv + h, c0:c0 + wv] = strip[:h, sx0:sx0 + wv]
    sa_ = sl[..., 3:4].astype(float) / 255
    st[..., :3] = (sl[..., :3] * sa_ + st[..., :3] * (1 - sa_)).astype(np.uint8)
    st[..., 3] = np.maximum(st[..., 3], sl[..., 3])
    st[..., 3] = np.where(mask, st[..., 3], 0)
    im = Image.fromarray(shadowed(st))
    im.save(V3W + f'fc_bottle_soup{i}.webp', quality=88, method=6); im.save(OUT + f'/soup{i}.png')
# 목(어깨 위) 유리 속은 옅게(.38): 병 뒤에 있는 부리·코가 유리 너머로 비친다(테두리 띠·고리·리본은 진하게). 몸통 유리는 그대로
ga = np.asarray(glass).copy(); sel = inner.copy(); sel[shoulder_top + 10:, :] = False
ga[..., 3] = np.where(sel, (ga[..., 3] * .38).astype(np.uint8), ga[..., 3]); glass = Image.fromarray(ga)
glass.save(V3W + 'fc_bottle_glass.webp', quality=88, method=6); glass.save(OUT + '/glass.png')
full = glass.copy(); full.alpha_composite(Image.open(OUT + '/soup0.png'))
full.save(V3W + 'fc_bottle.webp', quality=88, method=6); full.save(OUT + '/full.png')
mag = Image.new('RGBA', (max(full.size) + 80,) * 2, (255, 0, 255, 255)); mag.alpha_composite(full, ((mag.width - full.width) // 2, 40)); mag.convert('RGB').save(RAW + 'fc_bottle_v3.png')
# 입구 고리 y(맨 위 불투명 줄들)
info['mouth_y'] = int(np.where(A.any(1))[0][0])
json.dump(info, open(OUT + '/bottle.json', 'w'), indent=1); print(info)
