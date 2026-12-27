/* 앱 데이터 일관성 확인 — 어긋나면 종료 코드 1. 실행: node tools/app/check_app_data.mjs
   1) 카탈로그의 read / readEn 표시가 실제 파일과 맞는지 (잠자리 탭 목록의 근거)
   2) 보호자 화면, npm 잠금 파일, iOS 설정이 package.json 버전과 같은지
   3) tales/stickers.js: 카탈로그의 모든 동화에 10칸, k 형식·중복, img 파일이 있는지
   4) 영어 읽어 주기의 pop 말풍선에 영어 화면 글자가 있는지 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = readFileSync(join(root, 'tales/catalog.js'), 'utf8');
const TALES = new Function(src + '; return TALES;')();
let bad = 0;
for (const t of TALES) {
  const d = join(root, 'tales', t.folder || t.id);
  const ko = existsSync(join(d, 'read_script_el.json')) && existsSync(join(d, 'read_narration_el.js'));
  const en = existsSync(join(d, 'read_script_en.json')) && existsSync(join(d, 'read_narration_el_en.js'));
  const file = join(d, (t.folder || t.id) + '.js');
  const code = existsSync(file) ? readFileSync(file, 'utf8') : '';
  // 「구두장이와 요정」처럼 읽기 모드에서 같은 장면을 직접 연출하는 편도 있다.
  const mode = code.match(/\bconst\s+(\w+)\s*=\s*T\.reading\(\)/)?.[1];
  const direct = mode && /Tale\.mount\(\{[^}]*\bread:\s*true\b/.test(code) &&
    new RegExp('if\\s*\\(\\s*' + mode + '\\s*\\)').test(code);
  const acts = /T\.readPlay(\.call)?\(/.test(code) || direct;
  const wantKo = ko && acts, wantEn = wantKo && en;
  if (!!t.read !== wantKo) { console.log(`어긋남 ${t.id}: read=${!!t.read}, 파일·읽기 연출=${wantKo}`); bad++; }
  if (t.read) for (const k of ['key_wide', 'key_tall', 'tile']) if (!existsSync(join(root, 'assets/thumbs', `${t.id}_${k}.webp`))) { console.log(`없음 ${t.id}: 잠자리 플레이어 표지 ${t.id}_${k}.webp`); bad++; }
  if (!!t.readEn !== wantEn) { console.log(`어긋남 ${t.id}: readEn=${!!t.readEn}, 영어 파일=${wantEn}`); bad++; }
  if (wantEn) {
    // pop:배우,글자 또는 pop:x,y,글자. '앗, 치마가!'처럼 글자 자체에도 쉼표가 들어간다.
    const labels = new Set();
    JSON.parse(readFileSync(join(d, 'read_script_en.json'), 'utf8'), (_, value) => {
      const m = typeof value === 'string' && value.match(/^pop:[^,]+,(?:[^,가-힣]+,)?(.+)$/);
      if (m && /[가-힣]/.test(m[1])) labels.add(m[1]);
      return value;
    });
    const ui = new Function(readFileSync(join(d, 'narration_en.js'), 'utf8') + '; return TEXT_EN;')();
    for (const label of labels) {
      if (!ui[label]?.trim() || /[가-힣]/.test(ui[label])) {
        console.log(`영어 말풍선 번역 누락 ${t.id} · ${label}`);
        bad++;
      }
    }
  }
}
const STICKERS = new Function(readFileSync(join(root, 'tales/stickers.js'), 'utf8') + '; return STICKERS;')();
for (const t of TALES) {
  const a = STICKERS[t.id] || [];
  if (a.length !== 10) { console.log(`어긋남 스티커 ${t.id}: ${a.length}칸`); bad++; }
  if (new Set(a.map(c => c.k)).size !== a.length || a.some(c => !/^[a-z0-9_]{1,40}$/.test(c.k))) { console.log(`어긋남 스티커 ${t.id}: k 형식·중복`); bad++; }
  for (const c of a) if (c.img && !existsSync(join(root, c.img))) { console.log(`어긋남 스티커 ${t.id}.${c.k}: 파일 없음 ${c.img}`); bad++; }
}
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const av = (readFileSync(join(root, 'home.js'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1];
if (av !== pkg) { console.log(`어긋남 APP_VERSION: home.js=${av}, package.json=${pkg}`); bad++; }
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
if (lock.version !== pkg || lock.packages[''].version !== pkg) {
  console.log(`어긋남 package-lock.json: ${lock.version}, ${lock.packages[''].version}, package.json=${pkg}`);
  bad++;
}
const project = join(root, 'ios/App/App.xcodeproj/project.pbxproj');
if (existsSync(project)) {
  const settings = readFileSync(project, 'utf8');
  const versions = [...settings.matchAll(/^\s*MARKETING_VERSION\s*=\s*"?([\d.]+)"?;/gm)].map(m => m[1]);
  if (!versions.length || versions.some(v => v !== pkg)) {
    console.log(`어긋남 iOS MARKETING_VERSION: ${versions.join(', ')}, package.json=${pkg}`);
    bad++;
  }
}
console.log(bad ? `오류 ${bad}건` : `통과: ${TALES.length}편 중 읽어 주기 ${TALES.filter(t => t.read).length}편, 영어 ${TALES.filter(t => t.readEn).length}편`);
process.exit(bad ? 1 : 0);
