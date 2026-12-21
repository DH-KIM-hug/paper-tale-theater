// 각 모양의 원점은 그 모양을 글자에 붙일 자리다. 글자 하나 높이가 약 100.
const p = (color, d) => `<path fill="#${color}" d="${d}"/>`
const line = (color, w, d, dash = '') => `<path fill="none" stroke="#${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ' stroke-dasharray="' + dash + '"' : ''} d="${d}"/>`
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#${color}"/>`
const oval = (x, y, rx, ry, color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#${color}"/>`
const move = (art, x, y, scale = 1, angle = 0) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`
const series = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
const leaf = color => p(color, 'M0 0 Q-20 -31 11 -53 Q23 -23 0 0Z')
const star = p('e89a25', 'M-1 -42 L12 -13 L44 -11 L20 11 L25 40 L-2 26 L-32 39 L-24 8 L-45 -16 L-13 -15Z')
  + p('ffd958', 'M0 -43 L12 -16 L42 -12 L17 7 L24 34 L-2 21 L-30 35 L-22 6 L-44 -16 L-13 -17Z')
const gear = series(9, i => move(p('256da6', 'M-8 -19 L-7 -35 L6 -35 L8 -21Z'), 0, 0, 1, 40 * i))
  + dot(0, 0, 28, '256da6') + dot(0, 0, 16, 'e1f8ff') + dot(0, 0, 10, '83cbea')
const cloud = p('fffcf5', 'M-58 15 C-86 11 -75 -25 -48 -19 C-38 -53 1 -40 7 -23 C25 -33 41 -20 42 -10 C70 -14 78 20 54 22 Q-12 27 -58 15Z')
const wheel = dot(0, 0, 24, '223146') + dot(1, -1, 13, 'fff2d7') + dot(1, -2, 6, 'd54633')
const bow = p('b62134', 'M-5 0 Q-12 8 -20 18 L-11 16 L-8 22 L0 4 L11 22 L14 15 L21 16 Q11 6 6 -1Z')
  + p('df343a', 'M-1 -2 C-27 -30 -35 -5 -29 7 Q-26 16 -2 3 C26 20 34 8 29 -10 Q26 -23 -1 -2Z')
  + line('ff7862', 3, 'M-24 -7 Q-21 -11 -12 -5 M12 -5 Q22 -12 24 -6')
  + dot(0,0,7.5,'aa202c') + dot(-1,-2,6,'f4483e')
const braid = p('ce8529', 'M1 -4 Q10 -4 17 10 Q24 47 54 75 L49 84 Q2 71 -12 31 Q-23 -5 1 -4Z')
  + p('ffcf4c', 'M42 83 Q61 78 65 86 Q76 98 91 93 Q81 108 61 104 Q47 100 42 83Z')
  + series(4, i => move(
    p('b77523', 'M-14 -8 Q9 -6 19 7 L11 26 Q-19 16 -14 -8Z')
    + p('ffda64', 'M-14 -10 Q5 -6 14 8 L10 21 C-7 14 -24 8 -14 -10Z')
    + p('c28124', 'M-6 26 Q-9 12 14 -7 Q30 10 -6 26Z')
    + p('f4a731', 'M0 19 Q-5 11 16 -6 Q23 8 0 19Z')
    + line('fef3a6',2.7,'M-11 -3 Q-8 2 -2 5'), 4*i*i-2*i,19*i+1,1-.035*i,-i*15))
  + move(bow,49,80,.94,-39)
const holly = p('25824b', 'M0 0 L-19 0 Q-16 -10 -36 -12 Q-28 -21 -43 -36 Q-22 -30 -17 -40 Q-14 -23 -1 -25Z')
  + p('51a757', 'M3 -4 Q12 -23 21 -18 Q29 -16 37 -32 Q37 -17 45 -11 Q28 -7 35 3 Q21 -2 18 8Z')
  + dot(-9, -5, 9, 'e15139') + dot(8, -5, 9, 'be2731') + dot(-1, 7, 10, 'ea4335')
const present = p('a52830', 'M-34 -23 L34 -24 L34 28 L-34 28Z') + p('ee5133', 'M-39 -27 L39 -28 L39 -10 L-39 -9Z')
  + p('ffc24f','M-7 -28 L7 -28 L8 28 L-8 28Z') + line('ffd564',8,'M0 -28 C-13 -59 -44 -35 0 -27 C16 -59 44 -35 0 -27')
const basket = p('96512f','M-36 -8 L35 -8 L28 24 Q-2 35 -28 24Z')
  + line('834125',7,'M-27 -1 C-26 -57 26 -52 28 2') + p('ecbb65','M-32 -8 L31 -7 L24 18 Q-2 25 -24 18Z')
  + line('ad692d',4,'M-28 2 L26 1 M-24 12 L24 12 M-15 -7 L-11 21 M3 -8 L4 22 M17 -6 L15 20')
  + p('ed4737','M-37 -11 Q-22 -26 -4 -18 L9 -8 L-9 8 L-28 -6Z')
  + dot(-19,-13,3,'fff4d4') + dot(-8,-6,3,'fff4d4')
const hood = p('821624', 'M-43 10 Q-11 -20 23 -10 Q35 -5 36 10 Q10 1 -3 6 Q-31 15 -43 10')
  + p('d82f2b','M-46 11 Q-23 -44 5 -38 Q28 -32 35 4 Q6 -15 -46 11Z')
  + line('f16748',4,'M-29 -8 Q-13 -29 2 -29')

// 지붕을 만든 재료와 창의 크기가 보이도록 세 집을 각각 그린다.
function roof(i) {
  const color = ['e8a432','974925','bb3925'][i]
  const wall = ['ffda71','d78b48','e26647'][i]
  const details = [
    line('ffdf81', 3.3, 'M-22 -11 L-5 -30 M-8 -12 L1 -30 M7 -12 L7 -27 M19 -12 L13 -23'),
    line('955025', 3.2, 'M-32 3 H32 M-32 13 H32'),
    line('ffbc91', 3.1, 'M-32 1 H32 M-32 12 H32 M-20 1 V12 M20 1 V12 M-9 -9 V1 M9 -9 V1'),
  ][i]
  return p(wall,'M-33 -7 L0 -35 L33 -8 V24 H-33Z') + details
    + (i===2 ? p('96332a','M15 -27 V-44 H28 V-18Z') : '')
    + p(color, 'M-46 -5 L-2 -45 Q1 -47 4 -43 L45 -7 L37 2 L0 -28 L-38 4Z')
    + p('5c312a', 'M-8 24 V13 Q-8 1 0 1 Q9 1 9 12 V24Z')
}
const horns = p('f9d58e', 'M-23 9 Q-54 13 -51 -31 Q-38 -9 -17 -14Z M22 10 Q53 12 51 -32 Q41 -9 18 -16Z')
  + p('b06332','M-20 -10 Q-32 -18 -39 -9 L-29 7 L-14 11Z M19 -14 Q26 -20 38 -10 L28 8 L11 8Z')
const pad = p('469342','M-4 -1 L-47 -12 C-31 -39 44 -28 51 -6 C62 22 -31 30 -51 11 Q-59 2 -54 -1Z')
  + line('99c84d',3.3,'M-2 0 L27 8 M-2 0 L28 -12 M-5 3 L-20 14')
const drops = p('0e91ba','M-9 0 Q-14 -14 -1 -32 Q16 -14 10 -2 Q4 8 -9 0Z')
const ears = p('dc6687','M-22 6 C-67 -49 -31 -74 -11 -10 C-8 -60 29 -74 9 1Z')
  + line('ffb4bb',8,'M-21 -10 Q-28 -17 -32 -34 M1 -13 Q3 -25 11 -35')
const flag = line('503833',7,'M-22 43 L-22 -40')
  + p('fff3d7','M-20 -39 Q3 -53 36 -41 V1 Q7 -11 -20 2Z')
  + p('322f30','M-20 -39 L-1 -45 V-30 L-20 -24Z M-1 -30 L17 -31 V-17 L-1 -16Z M17 -45 L36 -41 V-27 L17 -31Z M-20 -11 L-1 -16 V-3 L-20 2Z M17 -17 L36 -13 V1 L17 -4Z')
const mouse = dot(-23,0,20,'636171') + dot(22,0,19,'636171') + dot(-23,0,11,'ed9d92') + dot(22,0,10,'ed9d92')
const foxTail = p('c94b21','M0 0 C-12 -1 -24 47 -97 23 Q-43 66 -9 41 C2 32 17 10 0 0Z')
  + p('fff2ce','M-62 29 L-97 23 Q-77 44 -59 47 L-66 39 L-52 39Z')
const jug = p('207991','M-14 -50 H16 L13 -15 C16 -1 34 16 27 38 Q19 52 -14 48 C-42 42 -28 13 -18 -7Z')
  + line('79c9cd',7,'M-17 -49 L19 -49 M-21 25 Q-4 35 22 25')
  + line('faf4d7',4,'M-13 5 Q-18 14 -17 19')
const gram = p('d99418','M-12 8 C-29 -16 5 -22 25 -30 Q30 2 8 11Z')
  + line('f9cb56',4,'M-5 4 L11 -15')
const violin = p('a44218','M0 -18 C19 -28 33 -11 21 1 Q9 12 24 23 C46 52 13 63 -7 60 C-29 59 -43 40 -23 22 Q-7 10 -18 -3 C-29 -14 -19 -30 0 -18Z')
  + p('e79435','M0 -11 C12 -17 20 -11 13 0 Q6 13 18 29 C33 50 7 55 -7 52 C-24 51 -31 44 -16 27 Q-3 14 -12 -2 C-20 -11 -12 -20 0 -11Z')
  + line('462a20',11,'M0 -53 V16 M-10 -43 H10') + line('fff2c7',3,'M0 -21 L0 44')
  + line('74321a',5,'M-12 23 L12 23 M-6 48 L7 48') + line('3b3022',4,'M-45 27 L55 -10')
const duck = p('a8bcca','M-47 1 Q-28 10 -12 4 C23 -13 27 -1 4 -25 C-3 -50 49 -53 44 -21 C42 -12 30 -13 34 5 C37 43 -34 39 -47 1Z')
  + p('ffb73c','M42 -30 L63 -22 L42 -18Z') + dot(33,-31,3,'453020')
  + p('f0cca0','M-24 8 Q-5 2 11 10 Q-1 30 -24 8Z')
const bell = dot(0,0,23,'f4b530') + p('bd5a20','M-21 9 Q0 29 21 7 C11 33 -11 33 -21 9Z')
  + dot(0,4,6,'6d3c29') + line('834220',4,'M0 6 L1 23') + line('ffe78b',6,'M-11 -8 L-6 -12')
const bowl = color => p(color,'M-38 -9 Q-33 31 0 31 Q31 31 38 -9Z') + oval(0,-8,38,11,'f9d7a1') + oval(0,-7,31,7,'aa612c')
  + line('fff0c7',4,'M-31 5 Q0 17 31 5')
const note = color => line(color,10,'M13 25 L14 -39 Q31 -29 34 -10')
  + oval(-3,27,21,15,color)
const rays = series(6,i => move(line(i%2?'eb8d19':'ffc749',10,'M0 -56 L0 -73'),0,0,1,i*33-126))
const wind = line('246899',7, 'M0 2 C28 -3 32 -42 10 -35 C0 -31 8 -22 8 -22 M-16 21 C25 16 62 7 56 34 C53 46 34 44 36 34')
const rope = line('a45d21',14,'M0 0 C24 45 -9 85 9 122 M0 107 L-8 128 M8 107 L21 124')
  + line('ffda83',7,'M0 0 C24 45 -9 85 9 122','8 6') + line('e5a443',11,'M-6 101 L14 97')
const sprouts = move(leaf('358340'),0,0,1.1,-60) + move(leaf('76b537'),0,0,1.18,-18)
  + move(leaf('276f3d'),-2,0,1.01,44) + line('bad45c',3.1,'M-6 -5 L-33 -26 M-1 -21 L-4 -40 M9 -8 L26 -23')
const bean = color => p(color,'M-14 -4 C-32 -27 21 -31 18 4 C16 33 -24 19 -14 2Z') + line('fff1c5',4,'M-9 -12 Q-5 -5 -8 2')
const flower = color => series(5,i=>move(oval(0,-11,9,12,color),0,0,1,72*i)) + dot(0,0,6,'f6b625')
const shoe = p('b32331','M-58 -9 Q-42 -5 -20 -14 Q3 3 34 -25 L46 -6 Q48 19 -18 26 Q-52 24 -58 -9Z')
  + p('e88a6b','M-48 -5 Q-35 0 -21 -10 Q-4 6 33 -18 Q22 -4 -8 4 Q-33 8 -48 -5')
  + line('265246',7,'M-52 11 Q-25 41 42 6') + move(flower('ffdf86'),14,6,.48,-8)
const swallow = p('162c44','M-44 16 Q-28 8 -12 -5 Q-30 -7 -44 -33 Q-12 -33 4 -14 Q14 -39 45 -47 Q33 -23 17 -14 Q35 -16 40 0 L54 3 L40 8 Q31 20 3 13 L-31 39 L-23 17Z')
  + p('fff4dc','M-22 16 Q2 10 16 -6 L28 5 Q19 22 -22 16Z') + dot(30,-4,3,'fff4dc') + dot(23,5,6,'dd5132')
const gourd = line('2d6939',6,'M2 -30 Q-12 -51 12 -57')
  + p('829536','M-15 -7 C-38 -29 1 -59 19 -37 Q32 -23 13 -10 C72 13 20 57 -20 39 Q-65 18 -15 -7Z')
  + p('c5ba47','M-10 -5 C-23 -29 0 -49 8 -31 Q15 -18 5 -5 C33 28 -2 51 -20 26 Q-31 8 -10 -5Z')
const temple = line('ba9a4e',8,'M-9 -34 Q-10 -67 8 -48 L10 -30')
  + p('377974','M-28 -32 Q-1 -45 26 -32 L34 18 L48 29 L-48 29 L-34 14Z')
  + line('79b6a0',6,'M-26 -24 L26 -24 M-33 15 L33 15')
  + dot(0,30,9,'e6ae50') + dot(0,-3,6,'ffc255')
  + line('dd9d39',5,'M-53 10 L-64 20 M53 10 L65 21')
const coin = dot(0,0,24,'c67714') + dot(0,-3,21,'ffcb38') + p('a95515','M-6 -9 L6 -9 L6 3 L-6 3Z')
const jar = p('632c1c','M-29 -25 C-64 7 -32 41 -25 48 L22 48 Q61 12 29 -25 L35 -33 L-34 -32Z')
  + p('944729','M-31 -18 Q-1 -13 26 -19 Q38 9 19 43 H-23 Q-45 20 -31 -18Z')
  + oval(0,-31,36,8,'9f5232') + oval(0,-31,28,5,'46221f')
  + line('db8d52',5,'M-35 0 Q0 11 38 -2 M-37 8 Q0 19 36 6')
  + move(coin,0,-51,.77,12) + move(coin,33,-77,.61,-18)
const shell = p('225846','M-52 19 Q-45 -33 0 -34 Q35 -33 50 19 Q7 39 -52 19Z')
  + p('55a253','M-41 16 L-30 -8 L-12 -11 L-6 12 L-17 24Z M-25 -17 L-8 -27 L11 -23 L14 -4 L-10 -4Z M22 -15 L37 -2 L41 11 L17 13 L17 0Z')
  + line('abc663',7,'M-51 17 Q-3 38 52 16')
const bubble = (x,y,r) => dot(x,y,r,'e6fbff') + dot(x+1,y+1,r*.75,'77dce2') + dot(x-r*.25,y-r*.28,r*.29,'f6feff')
const fin = p('39c9bb','M-64 35 Q-21 30 -16 -1 Q-39 -19 -28 -53 Q4 -47 -5 -6 Q6 -34 39 -38 C48 -6 19 7 -5 4 Q-14 41 -61 46Z')
  + line('99fbda',4,'M-17 8 Q-10 4 -22 -40 M-13 11 Q3 -10 26 -26')
const witchHat = p('21132e','M-56 0 C-74 15 36 35 54 5 Q59 -2 29 -6 L1 -59 Q-36 -67 -46 -43 L-18 -49 L-34 -4Z')
  + p('643574','M-19 -16 Q-3 -17 17 -29 L29 -8 Q2 4 -32 -2Z')
  + line('ffab33',7,'M-27 -10 Q-5 -5 24 -17') + p('ffe35e','M-6 -20 L8 -22 L11 -9 L-4 -6Z')
const candy = (wrap, center) => p(wrap,'M-20 -9 L-53 -28 L-49 -9 L-57 9 L-51 26 L-18 8Z M17 -10 L51 -28 L46 -12 L55 1 L50 27 L18 11Z')
  + dot(0,0,26,center) + line('fff7cf',7,'M-13 -18 C-3 -6 -3 8 10 20 M5 -21 Q12 -7 22 -3')
const wheat = line('9c5c13',5,'M-13 50 Q-2 16 5 -44')
  + series(3,i=>move(p('ffbf42','M0 5 Q-25 0 -23 -25 Q-4 -21 0 5Z M1 6 Q28 4 25 -18 Q7 -16 1 6Z'), -7+5*i,26-i*20,1,6))
  + move(leaf('e9a92f'),4,-27,.69,0)
const comb = p('d23224','M-29 4 C-52 -26 -34 -37 -20 -18 C-26 -55 8 -62 5 -18 C19 -49 41 -33 28 -1Z')
const lolly = line('b54a33',9,'M-5 4 L-9 68') + dot(0,-8,35,'eb5386')
  + line('fff2d7',7,'M-27 -4 C-27 -39 25 -48 27 -10 C31 21 -13 27 -17 1 C-21 -22 13 -26 14 -8 Q16 6 3 1')
const clockFace = dot(0,0,44,'ba6b22') + dot(0,-2,39,'ffcf56') + dot(0,-2,31,'fffae6')
  + series(12,i=>move(line('a96023',3,'M0 -27 L0 -23'),0,-2,1,i*30))
  + line('394055',5,'M0 -23 L0 1 L-12 -11') + dot(0,0,4,'ab3922')
const slipper = p('93dfee','M-48 16 Q-31 -5 -13 6 C4 17 22 -7 32 -42 Q62 -27 45 1 L43 28 L36 29 L33 0 Q-14 47 -49 29 Q-55 23 -48 16Z')
  + line('e9fffc',5,'M-43 15 Q-18 33 24 -3 M25 -8 L34 -28') + move(flower('fff5d7'),-12,4,.55)
const apple = p('c9262d','M0 -25 C-43 -53 -59 -6 -31 29 Q-17 50 0 38 Q31 55 42 4 Q52 -40 0 -25Z')
  + p('ec4230','M-9 -24 Q-37 -41 -37 1 Q-22 39 -8 27 Q6 10 -9 -24')
  + line('70351e',7,'M0 -20 Q-2 -39 7 -54') + move(leaf('39833b'),1,-29,.78,48)
  + line('ffc897',7,'M-24 -3 L-20 -13')
const rose = p('912442','M-33 2 Q-42 -26 -15 -26 Q2 -47 19 -28 Q44 -22 33 0 Q39 24 14 29 Q-14 43 -29 18Z')
  + p('e34c56','M-27 0 C-38 -25 -2 -33 6 -14 Q23 -24 28 -6 Q14 26 -9 26 Q-35 21 -27 0')
  + line('93203c',5,'M-24 3 Q-1 24 13 3 C29 -21 -9 -25 -11 -4 Q-10 8 2 0')
  + line('ff9580',4,'M-24 -7 Q-19 -21 -8 -19')
const roseSprig = move(leaf('336339'),0,19,.86,-74) + move(leaf('477144'),8,18,.86,64) + rose
const horn = p('e69420','M-17 0 L0 -67 Q20 -27 20 0Z')
  + p('ffdd68','M-13 -6 L0 -64 L6 -7Z') + line('fff7c7',5,'M-10 -18 L12 -27 M-6 -34 L5 -40')
const rainbow = ['ef6a7a','ffcb50','50bda4','83aff0'].map((c,i) => {
  const r=68-i*11
  return line(c,12, 'M-'+r+' 0 A'+r+' '+r+' 0 0 1 '+r+' 0')
}).join('')
const bed = ['409490','dd7260','e7ac46'].map((c,i)=>move(
  p(c,'M-50 -7 Q-51 -14 -39 -12 L42 -11 Q55 -12 50 8 Q49 15 -34 11 Q-54 14 -50 -7Z')
  + line('fff1cb',3,'M-38 0 H37','6 9'),i%2?-3:2,28-i*23,1,i%2?3:-2)).join('')
  + dot(1,-46,18,'4a9227') + dot(-4,-51,6,'b8df60')
const crown = p('f5ad2f','M-38 -32 L-19 -12 L0 -48 L19 -12 L38 -32 L30 2 Q3 12 -29 2Z')
  + line('fbe46c',5,'M-29 -3 Q0 3 29 -4') + dot(0,-46,7,'ffcd45')
  + dot(-37,-33,6,'e69b28') + dot(38,-34,6,'e69b28') + dot(0,-19,7,'c93938')
const moon = p('edac28','M4 -46 C-16 -12 3 19 39 17 C15 59 -48 37 -42 -10 Q-38 -42 4 -46Z')
const tallHat = p('22273e','M-37 -46 Q-1 -57 35 -47 L30 0 Q-3 12 -31 2Z')
  + line('df4330',8,'M-32 -38 Q0 -46 32 -39')
  + line('ffbb3c',8,'M-30 -10 Q6 -4 30 -12')
  + dot(0,-25,7,'ffc943')
const nut = p('a65a22','M-2 -41 C55 -33 42 33 2 36 C-33 39 -50 -20 -2 -41Z')
  + line('f6ba63',6,'M-1 -34 Q-10 2 -2 32 M-12 -20 Q-31 6 -14 16 M11 -20 Q29 5 15 15')
const stocking = p('bf2a32','M-20 -24 L24 -24 L26 27 Q22 48 -28 45 Q-53 42 -46 19 L-21 9Z')
  + p('fff0d7','M-28 -42 Q0 -47 32 -40 L32 -18 L-28 -19Z M-42 18 Q-32 18 -31 43 Q-54 40 -42 18Z')
  + move(star,1,0,.29)
const flake = color => series(6,i=>move(line(color,6,'M0 0 V-42 M-12 -37 L0 -25 L12 -37'),0,0,1,60*i))
const icing = (width,letters)=> letters.map((g,i)=>{
  const x=g.center - g.w/2 - letters[0].center + letters[0].w/2
  if (i%2===0) return move(line('fff3da',5.7,'M0 17 Q9 9 18 16 T36 15 T54 14 T72 12 L84 10'),x,0)
  return move(dot(15,33,5,'de2526')+dot(15,56,5,'7bc346'),x,0)
}).join('')
const elfHat = p('ce302b','M-38 0 Q-8 -49 44 -49 L23 9Z')
  + dot(43,-47,11,'ffce5a') + line('fff1d0',13,'M-36 -3 L24 10')
const elfBoot = p('ae202d','M-17 -36 L29 -30 L28 14 Q-2 45 -50 21 Q-65 0 -49 -20 Q-44 -3 -21 0Z')
  + line('ef452f', 12,'M-48 4 Q-24 23 18 5')
  + line('f9b143',6,'M-51 23 Q-23 42 29 14')
  + line('ffda6f',8,'M-21 -18 C-43 -50 -57 -12 -21 -18 C-8 -42 9 -18 -21 -18')
export function decorate(id, {en, paper, find, place, clip}) {
  switch (id) {
    case 'xmas_tree': {
      place(find('할아버지가', 'Brings'), holly, .98, -2, 1.08, 20)
      place(find('선물', 'Presents'), present, -.16, 70, 1.08, -9)
      break
    }
    case 'patjuk': {
      const tiger = find('호랑이', 'Tiger')
      clip(tiger, (w, letters) => letters.map((g, index) => {
        const left = g.center - g.w / 2 - tiger.left
        const mark = en ? 'M-6 38 L43 56 L-3 56Z M75 61 L29 77 L76 79Z'
          : 'M-3 14 L40 33 L0 28Z M108 22 L63 45 L108 39Z M102 62 L62 74 L111 78Z'
        return (index % 2 || index === letters.length - 1) ? move(p('502b25', mark),left,0) : ''
      }).join(''))
      const tail = line('ee7f34',19,'M-4 8 C40 29 71 -10 45 -41')
        + line('512e25',19,'M48 -36 L44 -44 M52 -11 L51 -8 M31 12 L28 13')
      if (en) place(tiger,tail,.88,14,.86,-73,true)
      else place(tiger,tail,1,73,1.04,1,true)
      break
    }
    case 'rapunzel': {
      place(find('젤','zel'),braid,1.14,10,1.15,5)
      break
    }
    case 'red_car': {
      const car = find('빨간 자동차','Red Car')
      const w = car.width * .91
      const lane = 'M0 0 Q' + w / 2 + ' -14 ' + w + ' -6'
      place(car, line('364155',23,lane) + line('fff4d8',5,lane,'22 18')
        + move(wheel,w*.13,1) + move(wheel,w*.87,-5),.04,126)
      place(find('나의','My'),star,en ? -.13 : 1.3,35,.72,9)
      break
    }
    case 'kkultteok': {
      place(find('구름','Cloud'),cloud,.43,60,1.95,-5,true)
      place(find('공장','Factory'),gear,en ? 1.11 : .25,en ? 52 : 78,en ? 1.16 : .87,12)
      break
    }
    case 'red_hood': {
      place(find('빨간','Red'),hood,.13,-8,1.04,-14,true)
      place(find('모자','Hood'),basket,1.15,75,1.1,10)
      break
    }
    case 'three_pigs': {
      const pigs = find('삼형제','Little Pigs')
      for (let i=0; i<3; i++) place(pigs,roof(i),(i+.5)/3 + .01, (en ? -16 : -19)-i*2, en ? 1.12 : .94,[-4,4,-5][i],true)
      break
    }
    case 'frog': {
      place(find('소','Ox'),horns,.49,2,1.16,4,true)
      place(find('리','og'),pad,.8,96,1.04,-8,true)
      place(find('리','og'),drops,1.15,60,.9,33)
      place(find('리','og'),drops,1.35,77,.65,62)
      break
    }
    case 'rabbit': {
      const turtle = find('거','Tur')
      place(find('토','Ra'),ears,.33,12,1,-6,true)
      place(find('거북이','Turtle'),flag,1.13,52,1.08,13)
      clip(turtle, w => series(4,i => series(4,j => move(
        line('82b146',4,'M-14 -8 L0 -16 L14 -8 L14 8 L0 16 L-14 8Z'),
        i * w/3 + (j%2 ? 14 : 0),j * 24 + 15))))
      break
    }
    case 'lion_mouse': {
      place(find('쥐','se'),mouse,.54,en ? 21 : -4,1.12,-8,true)
      place(find('쥐','se'), line('7b6063',7,'M-2 0 Q21 14 27 -11 C32 -34 10 -27 25 -45'),.93,80,1.1,6,true)
      clip(find('사','Li'),()=>p('df8127','M4 16 L60 14 L41 39 L21 21 L26 57 L0 32Z'))
      break
    }
    case 'fox_crane': {
      place(find('여','Fo'),foxTail,en ? .18 : .16,en ? 82 : 58,en ? .98 : 1.03,en ? -1 : 18,true)
      place(find('미','ne'),jug,1.30,41,1.12,8)
      break
    }
    case 'ant_grasshopper': {
      place(find('개','A'),gram,en ? .08 : -.2, en ? 2 : 38,1.14,-40)
      place(find('개','A'),gram,en ? -.28 : -.21,en ? 23 : 79,.81,7)
      place(find('이','pper'),violin,en ? 1.24 : 1.52,44,1.12,22)
      break
    }
    case 'ugly_duckling': {
      place(find('리','ing'),duck,en ? 1.26 : 1.25,57,1.05,6)
      place(find('미','Th'),leaf('4a7850'),.06,87,1.3,-55,true)
      place(find('미','Th'),leaf('7d9844'),.03,89,1.55,-31,true)
      break
    }
    case 'wolf_goats': {
      const flock = find('아기 염소','Seven Kids')
      for(let i=0; i<7; i++) place(flock,bell,-.046 + .182*i,127 + 5*Math.sin(i/2),.93,(i-3)*6)
      break
    }
    case 'goldilocks': {
      const bear = find('골디락스와','Goldilocks')
      for(let i=0; i<3; i++) place(bear,bowl(['d86b48','4ea8aa','ffac41'][i]),1.11+.156*i,67+3*i,1-.14*i,0)
      break
    }
    case 'bremen': {
      const music = find('음악대','Musicians')
      place(music,note('f25e39'),1.12,39,1.18,8)
      place(music,note(paper ? '26738b' : 'ffe674'),1.35,22,.84,19)
      break
    }
    case 'sunmoon': {
      const siblings = find('오누이','Moon')
      place(siblings,rope,1.05,12,.84,-6,true)
      place(find('해','Sun'),rays,en ? .19 : .45,51,.89,2,true)
      break
    }
    case 'sun_wind': {
      place(find('해','Sun'),rays,en ? .25 : .48,48,1.04,-4,true)
      place(find('람','Wind'),wind,en ? 1.06 : 1.16,50,1.13,-8)
      break
    }
    case 'turnip': {
      place(find('무','ip'),sprouts,.51,1,1.06,11,true)
      clip(find('무','ip'),width => p('a35c91','M-1 70 Q'+width/2+' 42 '+width+' 70 V126 H-1Z'))
      break
    }
    case 'kongjwi': {
      place(find('팥쥐','Patjwi'),shoe,en ? 1.17 : 1.28,61,1.04,-19)
      place(find('콩','Ko'),bean('679333'),-.26,45,.8,24)
      place(find('콩','Ko'),bean('9d2c25'),-.18,82,.68,-55)
      break
    }
    case 'heungbu': {
      place(find('흥부','Heu'),gourd,-.18,50,.84,-20)
      place(find('놀부','Nolbu'),swallow,en ? 1.18 : 1.24,32,1.04,-7)
      break
    }
    case 'magpie': {
      place(find('까치','Magpie'),temple,en ? 1.18 : 1.28,52,1.13,12)
      break
    }
    case 'magic_jar': {
      place(find('리','ar'),jar,1.44,63,1.06,6)
      break
    }
    case 'byeoljubu': {
      place(find('별주','Terrapin'),shell,en ? .46 : .52,en ? 124 : 119,1.03,-3,true)
      place(find('전','and'),bubble(0,0,14)+bubble(20,-30,9),1.13,43,1)
      break
    }
    case 'little_mermaid': {
      place(find('주','id'),fin,1.26,62,1.03,10,true)
      place(find('인','The'),bubble(0,0,14)+bubble(14,-36,8)+bubble(-14,-52,6),-.17,69,1.1)
      break
    }
    case 'witch_candy': {
      place(find('마녀','Witch'),witchHat,.16,-3,.96,14)
      const night=find('핼러윈','Halloween')
      place(night,candy('f9b644','ec4286'),1.15,64,1.02,14)
      place(night,candy('afd551','74c336'),-.15,56,.9,-18)
      break
    }
    case 'red_hen': {
      place(find('암','He'),comb,.48,9,.96,-4,true)
      place(find('탉','Hen'),wheat,en ? 1.21 : 1.41,42,1.09,10)
      break
    }
    case 'hansel': {
      place(find('텔','tel'),lolly,en ? 1.28 : 1.46,30,1.1,12)
      clip(find('헨젤','Hansel'),(w,letters)=> letters.map((g,i)=>move(
        dot(0,0,5,i%2?'ffc066':'fa6583')+dot(0,14,5,'75dfc6'),g.center-g.w/2-letters[0].center+letters[0].w/2 + (en?14:85),25)).join(''))
      break
    }
    case 'cinderella': {
      place(find('신데','Cin'),clockFace,en ? -.21 : -.22,42,.91,-7)
      place(find('라','lla'),slipper,en ? 1.36 : 1.47,70,1.13,1,true)
      break
    }
    case 'snow_white': {
      place(find('주','ite'),apple,en ? 1.31 : 1.61,51,1.02,9)
      break
    }
    case 'beauty_beast': {
      place(find('야수','Beast'),roseSprig,en ? 1.17 : 1.26,45,1.08,-8)
      break
    }
    case 'unicorn': {
      const target=find('유니콘','Unicorn')
      place(target,horn,.16,19,.85,-17,true)
      place(target,rainbow,.64,14,en ? 1.13 : 1.24,-8,true)
      break
    }
    case 'princess_pea': {
      place(find('공주','Pea'),bed,1.29,52,1.03,4)
      break
    }
    case 'frog_prince': {
      place(find('왕','Prin'),crown,en ? .24 : .42,4,1.1,-11,true)
      place(find('자','ce'),dot(0,0,23,'be6821')+dot(-1,-3,21,'ffc544')+dot(-7,-10,7,'fff5b7'),1.16,73,1.01)
      break
    }
    case 'sleeping_beauty': {
      const woods=find('잠자는 숲속의 공주','Sleeping Beauty')
      const w=woods.width
      const stem = `M0 -15 Q8 11 ${w*.22} -1 T${w*.66} 0 T${w} -8`
      place(woods,line('416335',5,stem)+move(roseSprig,13,-8,.75,-10)+move(roseSprig,w-16,-9,.56,11)
        + move(leaf('78a13d'),w*.21,1,.69,56)+move(leaf('567432'),w*.76,-2,.64,124),0,106,1,0,true)
      place(find('주','ty'),moon,1.23,13,.77,9)
      break
    }
    case 'nutcracker': {
      const toy=find('호두까기','Nutcracker')
      place(toy,tallHat,en ? .06 : .11,en ? 5 : 1,.96,-9,true)
      place(find('형','er'),nut,1.38,58,1.07,25)
      clip(toy,(w,letters)=>letters.map((g,i)=>i%2===1 ? move(
        line('ffcd54',4.8,'M-7 35 L7 34 M-7 48 L7 47'),g.center-toy.left+g.w*.28,0) : '').join(''))
      break
    }
    case 'night_before': {
      const snow = paper ? '3d7491' : 'f2fbff'
      place(find('크리스마스','Night Before'),flake(snow),1.12,30,1,-6)
      place(find('전날 밤','Christmas'),stocking,en ? 1.12 : 1.24,47,1.16,-12)
      break
    }
    case 'gingerbread': {
      const bread=find('진저브레드맨','Gingerbread')
      clip(bread,icing)
      place(bread,holly,.97,-5,1.03,15)
      break
    }
    case 'elves_shoemaker': {
      place(find('요정','Elves'),elfHat,.24,2,.94,-8,true)
      place(find('정','ker'),elfBoot,en ? 1.41 : 1.61,71,1.09,11)
      break
    }
    default: throw new Error('작품의 단서가 없습니다 ' + id)
  }
}
