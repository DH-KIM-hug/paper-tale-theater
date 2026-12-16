/* node tools/app/gen/pack_xmas_tree.mjs
   원화 PNG가 있을 때만 사용한다. 앱 빌드에는 저장소의 WebP가 그대로 들어간다.
   한 장에 나란히 그린 여러 자세는 jobs_xmas_tree.json의 frames로 나눈다.
   전체 그림을 다시 그렸다면 새 원화의 여백과 잘라낼 좌표도 다시 확인한다. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const jobs = JSON.parse(readFileSync('tools/app/gen/jobs_xmas_tree.json', 'utf8'));
const sizes = {};
const covers = {
  xt_cover_wide: 'key_wide', xt_cover_tall: 'key_tall',
  xt_coverg_wide: 'key_wide_Bg', xt_coverg_tall: 'key_tall_Bg',
  xt_title: 'lt', xt_title_en: 'lt_en', xt_card: 'card', xt_tile: 'tile',
  xt_back_wide: 'back_wide', xt_back_tall: 'back_tall',
};
const thumbs = 'assets/thumbs/xmas_tree_';
function convert(src, dest, crop, [w, h], quality) {
  const args = ['-quiet', '-m', '5', '-q', quality];
  if (crop) args.push('-crop', ...crop);
  if (w && h) args.push('-resize', w, h);
  execFileSync('cwebp', [...args.map(String), src, '-o', dest]);
}
for (const { id, out, frames, size: [w, h] } of jobs) {
  const buf = readFileSync(out);
  assert.equal(buf.readUInt32BE(16), w, out);
  assert.equal(buf.readUInt32BE(20), h, out);
  if (covers[id]) {
    const crop = frames?.[id];
    const dims = id.startsWith('xt_title') ? [640, Math.round(640 * crop[3] / crop[2])]
      : ['xt_card', 'xt_tile'].includes(id) ? [720, 540]
      : id === 'xt_back_wide' ? [1200, 800] : id === 'xt_back_tall' ? [1000, 1150] : [];
    convert(out, thumbs + covers[id] + '.webp', crop, dims, crop ? 93 : 86);
    continue;
  }
  if (id === 'xt_santa_wide') convert(out, 'assets/banner/xmas_tree.webp', null, [1600, 900], 84);
  for (const [key, crop] of Object.entries(frames || { [id]: null })) {
    assert(!sizes[key], key);
    const [x, y, width, height] = crop || [0, 0, w, h];
    assert(x >= 0 && y >= 0 && x + width <= w && y + height <= h, key);
    const max = key === 'xt_tree' ? 1250 : /^xt_(mom_|(table|tub|sink|quilt)$)/.test(key) ? 1024 : crop ? 740 : 1920;
    const scale = Math.min(1, max / Math.max(width, height));
    const dims = [Math.round(width * scale), Math.round(height * scale)];
    sizes[key] = dims;
    convert(out, 'assets/v3w/' + key + '.webp', crop, scale < 1 ? dims : [], crop ? 91 : 86);
  }
}
const rows = Object.entries(sizes).sort().map(([k, v]) => '  ' + k + ': [' + v.join(', ') + '],');
writeFileSync('tales/xmas_tree/art.js',
  '/* WebP 원본 크기. 자세가 바뀔 때도 종이 조각의 가로세로 비율을 유지한다. */\nconst XT_ART = {\n' +
  rows.join('\n') + '\n};\n');
console.log('무대 ' + rows.length + '장, 표지와 제목 ' + jobs.filter(j => covers[j.id]).length + '장, 배너 1장');
