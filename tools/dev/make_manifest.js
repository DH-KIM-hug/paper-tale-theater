// 개발자 검증용: 각 동화의 음성 목록(한국어·영어)을 tools/dev/manifest.json 으로 만든다.
// 사용: node tools/dev/make_manifest.js   (narration*.js 를 샌드박스에서 읽는다)
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..', 'tales');
const out = {};
for (const t of fs.readdirSync(root).sort()) {
  const dir = path.join(root, t);
  if (!fs.statSync(dir).isDirectory() || !fs.existsSync(path.join(dir, 'narration_el.js'))) continue;
  const read = f => { const p = path.join(dir, f); if (!fs.existsSync(p)) return {}; const ctx = { NARRATION_CLIPS: {}, NARRATION_CLIPS_EN: {}, VOICE_LINES: {}, VOICE_LINES_EN: {} }; vm.runInNewContext(fs.readFileSync(p, 'utf8'), ctx); return ctx; };
  const ko = read('narration_el.js'), en = read('narration_el_en.js');
  const kr = Object.assign({}, ko.NARRATION_CLIPS), enr = Object.assign({}, en.NARRATION_CLIPS_EN);
  // 영어 항목은 {t: 대사, c: 파일} 형태이므로 둘 다 받는다.
  // 배역+내레이터 두 조각 줄은 파일이 배열이다(한국어 ["cat_…", "nar_…"], 영어 {t, c: [...]}).
  // 2026-12-08: 배열을 '.c 없는 객체'로 보고 걸러 내 한국어 목록에서 두 조각 줄 217개(23편)가 통째로 빠졌고("흥, 알았어!" 등),
  // 영어는 두 번째 조각 앞에 ../../ 가 붙지 않았다. 배열은 조각마다 경로를 붙여 ' + ' 로 잇는다(검증 화면 vClipFile 과 같은 꼴)
  const isArr = Array.isArray;
  const toList = m => Object.entries(m).filter(([, v]) => !(v && typeof v === 'object' && !isArr(v) && !v.c)).map(([key, v]) => {
    const text = v && typeof v === 'object' && !isArr(v) ? (v.t || key) : key;
    const file = v && typeof v === 'object' && !isArr(v) ? v.c : v;
    // key = 녹음 맵의 열쇠(한국어 문장). 검증 화면이 목록 줄을 누르면 이 열쇠로 skipto 한다(영어 글로 찾으면 대사를 못 찾아 '불러오는 중'에 멈춤)
    return { text, ...(text !== key ? { key } : {}), file: [].concat(file).map(f => '../../' + f).join(' + ') };
  });
  let vs = {}; try { vs = JSON.parse(fs.readFileSync(path.join(dir, 'voice_script_el.json'), 'utf8')); } catch (e) { }
  // 읽어 주기 대본(read_script_el.json·_en.json)의 줄 순서: text = 화면 글, key = 클립 키(한국어 문장, skipto 에 쓴다)
  const rs = f => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).scenes.flatMap(s => s.lines.map(l => ({ text: l.en || l.text, key: l.text }))); } catch (e) { return null; } };
  const rko = rs('read_script_el.json'), ren = rs('read_script_en.json');
  out[t] = { ko: toList(kr), en: toList(enr), extra: Object.keys(ko.VOICE_LINES || {}).length, ...(rko ? { read_ko: rko } : {}), ...(ren ? { read_en: ren } : {}) };
}
fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(out, null, 0));
console.log(Object.keys(out).length, 'tales');
