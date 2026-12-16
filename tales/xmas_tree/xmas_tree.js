/* 산타 할아버지가 선물 준대!  3판. 숫자는 PLAN.md §14의 장과 대사 순서다. */
(() => {
  'use strict';
  async function run(T) {
    const S = XmasStage(T);
    const { A, src, put, hide, front, kid, baby, mom, car, group, element, image, stage, aim,
      snow, blink, wait, later, fade, pop, move, path, hop, sway, motion, dip } = S;
    const all = (...tasks) => Promise.all(tasks);
    const view = (x, y = 280, z = 1, ms = 630) => aim(x, y, z, ms);
    const text = Object.fromEntries(XT_STEPS.lines.map(l => [l.key, l.text]));
    const turn = (a, flipped) => { a.flip = flipped ? -1 : 1; a.place(a.x, a.y); };
    const firstLight = (x, y) => snow(x, y, 158, 142, 17);
    const toys = () => put('foreground', 'layer_toys', 48, 575, -148);
    const living = (n, x, dark = false, ms = 0) => {
      stage(n, dark ? 'living_night' : 'living_day', x, ms);
      firstLight(58, 56);
      put('tree', 'tree', 310, 468, 396);
    };
    function exclaim(pose = 'shout', flip = false) {
      dip(.85);
      const a = kid(pose, null, null, flip);
      blink(a.x + 65, a.y - a.h + 18, 3);
      return hop(a, 16, 420);
    }

    // 1장. 이불 밑의 몸은 침대 밖으로 보이지 않게 가리고, 발과 옷만 함께 움직인다.
    function room() {
      stage(1, 'room', 358);
      snow(140, 40, 200, 168, 20);
      put('quilt', 'quilt', 171, 382, -243);
      toys();
    }
    function peek(pose) {
      const a = kid(pose, 136, 395);
      a.im.style.clipPath = 'inset(0 0 35% 0)';
      front(A.quilt);
      return a;
    }
    async function secondSock() {
      const a = put('otherSock', 'sock_stripe', 607, 389, -49);
      await path(a, [[559, 360, -12], [515, 422, -6], [508, 469]], 570);
      blink(505, 448);
    }
    const dressing = {
      '1.1': async () => { await sway(A.quilt, 2.6, 700); await sway(A.quilt, 1.8, 680); },
      '1.2': () => move(mom('call', 628, 453), 491, 453, 720),
      '1.4': () => hop(A.quilt, 13),
      '1.5': () => path(peek('pj_think'), [[136, 324], [136, 340]], 420),
      '1.6': async () => {
        await pop(put('clothes', 'clothes', 461, 390, -119));
        mom('stand', null, null, false).gait = 'walk';
        await move(A.mom, 1100, 457, 1630);
        hide('mom');
      },
      '1.7': () => sway(A.kid, 4),
      '1.8': async () => {
        await all(move(A.kid, 169, 499, 410), hop(A.quilt, 6));
        hide('kid');
      },
      '1.9': async () => {
        const foot = put('foot', 'foot', 241, 358, -117);
        front(A.quilt);
        await move(foot, 350, 373, 740);
        await all(move(foot, 311, 371, 670), move(A.clothes, 414, 390, 670));
      },
      '1.10': () => { hide('foot'); return all(move(peek('pj_think'), 134, 346), view(301, 278, 1.06)); },
      '1.11': () => { blink(218, 159); return hop(A.kid, 11); },
      '1.12': () => { peek('pj_shout').place(134, 335); dip(); return hop(A.kid); },
      '1.13': async () => {
        hide('kid', 'clothes');
        const a = kid('pj_dress', 411, 464);
        await all(view(535), path(a, [[427, 432], [451, 464], [471, 431], [488, 464]], 1010));
      },
      '1.14': () => all(pop(put('sock', 'sock_stripe', 464, 440, -51, true)), view(642)),
      '1.16': secondSock, '1.19': secondSock,
      '1.20': async () => {
        hide('sock', 'otherSock');
        await all(view(548), pop(kid('wow', 488, 466), 540));
        blink(405, 303); blink(568, 303);
      },
      '1.21': () => exclaim(),
      '1.22': () => move(mom('clap', 915, 465), 650, 465, 990),
    };

    // 2장. 숟가락 위의 작은 트리와 문 너머의 큰 트리가 한눈에 보인다.
    function breakfast() {
      stage(2, 'kitchen', 500);
      put('tree', 'tree', 190, 365, 209);
      mom('stand', 775, 453);
      put('chair', 'highchair', 605, 465, 275);
      kid('eat', 438, 361, false, 225);
      baby('chair', 605, 350, false, 162);
      put('table', 'table', 470, 528, -425);
      put('food', 'breakfast', 455, 369, -126);
      put('spoon', 'spoon', 363, 325, -103);
      put('bud', 'broccoli', 327, 315, -48);
      put('plant', 'layer_plant', 48, 571, -137);
    }
    const spoon = (x, y, ms) => all(move(A.spoon, x, y, ms), move(A.bud, x - 35, y - 12, ms));
    const meals = {
      '2.1': () => fade(A.food.pos, 460),
      '2.2': () => view(321, 280, 1.09),
      '2.3': () => hop(A.kid),
      '2.4': () => all(view(609), sway(A.mom, 2)),
      '2.5': () => all(view(403, 289, 1.06), sway(A.kid, 3)),
      '2.6': async () => {
        for (let i = 0; i < 2; i++) { await spoon(347, 321, 228); await spoon(363, 327, 228); }
      },
      '2.7': () => {
        A.spoon.im.setAttribute('transform', 'rotate(17 -35 -14)');
        return all(view(323, 271, 1.11), spoon(356, 237, 1080));
      },
      '2.8': () => { blink(321, 207); return sway(A.kid, 3); },
      '2.9': () => { dip(); return hop(A.kid, 9); },
      '2.10': async () => {
        await spoon(459, 249, 835);
        A.spoon.im.removeAttribute('transform');
        hide('bud');
        await all(move(A.spoon, 362, 325), sway(A.kid, 3.5, 780));
      },
      '2.11': () => view(541, 289, 1.1),
      '2.12': () => hop(A.baby, 12),
      '2.13': async () => {
        await move(A.spoon, 454, 251, 435);
        put('food', 'breakfast_empty', null, null, -138);
        await move(A.spoon, 410, 332, 580);
        blink(467, 314);
      },
      '2.14': async () => {
        const a = kid('run', 261, 485);
        front(a);
        await all(move(a, 915, 486, 1580), view(762, 280, 1, 1570));
      },
    };

    // 3장. 친구가 멈추라고 하면 자동차는 그대로 멈추고 노란 블록만 굴러온다.
    function daycare() {
      stage(3, 'daycare', 507);
      snow(261, 63, 479, 125, 27);
      kid('play', 376, 456);
      put('friend', 'friend_build', 646, 449);
      put('tower', 'tower', 533, 449, 169);
      put('blocks', 'layer_blocks', 939, 580, -157);
    }
    const tower = {
      '3.1': () => pop(put('block', 'block_yellow', 533, 282, -67), 475),
      '3.2': () => pop(car('red', 409, 470)),
      '3.3': () => path(A.red, [[376, 470], [390, 469], [440, 462]], 950),
      '3.4': async () => {
        await move(A.red, 479, 452, 390);
        put('tower', 'tower_fall', 539, 450, -137);
        await all(sway(A.tower, 6, 390), path(A.block, [[514, 242, 15], [509, 342, 66], [490, 413, 117], [479, 461]], 765));
      },
      '3.5': () => { dip(1.3, .08); return hop(put('friend', 'friend_stop'), 8); },
      '3.6': () => view(510, 309, 1.11),
      '3.7': () => sway(A.kid, 3),
      '3.8': () => sway(kid('sulk', 376, 456), 5),
      '3.9': () => path(A.block, [[460, 441, 59], [443, 461, 148], [425, 467, 180]], 685),
      '3.10': () => { kid('play'); return view(507, 307, 1.1); },
      '3.11': () => { kid('whisper'); return dip(2.1); },
      '3.12': () => sway(A.kid, 1.6, 900),
      '3.13': async () => {
        kid('give', 387, 451);
        front(A.block);
        await path(A.block, [[421, 413], [440, 352], [469, 348]], 890);
      },
      '3.14': () => sway(A.kid, 2.2, 640),
      '3.15': () => hop(put('friend', 'friend_smile'), 8),
      '3.16': async () => {
        await all(view(508), move(A.red, 401, 483), move(A.block, 508, 231, 590));
        await pop(put('tower', 'tower', 532, 448, 202), 580);
        await move(A.block, 532, 248, 355);
        blink(532, 225);
        await all(hop(A.kid, 9), hop(A.friend, 8));
      },
    };
// 4장. 다툰 뒤엔 바로 자동차를 내주지 않는다. 안았다가, 망설였다가, 내민다.
    function share() {
      living(4, 516);
      kid('play', 418, 470);
      car('red', 465, 470);
      toys();
    }
    function tug(x) {
      return all(move(A.kid, x - 89, 463, 405), move(A.baby, x + 70, 444, 405), move(A.red, x, 372, 405));
    }
    async function buildRoad() {
      kid('play', 366, 466);
      baby('play', 654, 468);
      turn(A.red, true);
      await all(move(A.red, 616, 486), view(510));
      for (const [i, color] of ['blue', 'red', 'green', 'red', 'blue'].entries()) {
        await pop(put('road' + i, 'block_' + color, 404 + 52 * i, 516, -50), 185);
      }
    }
    async function tunnel() {
      // 문 모양의 노란 터널. 차가 두 기둥 뒤로 지나가고 그림 편지에 같은 모양으로 돌아온다.
      for (const [i, x] of [456, 560].entries()) {
        const post = put('post' + i, 'block_yellow', x, 494, -67);
        post.im.setAttribute('transform', 'translate(-13.7 -33.5) rotate(90)');
        await fade(post.pos, 215);
      }
      await move(put('roof', 'block_yellow', 508, 355, -137), 508, 430, 443);
    }
    const sharing = {
      '4.1': () => move(A.red, 530, 481, 740),
      '4.2': () => path(A.red, [[472, 470], [520, 475]], 720),
      '4.3': async () => {
        await move(baby('run', 782, 447, true), 608, 447, 735);
        baby('stand');
      },
      '4.4': () => {
        kid('pull', 427, 463);
        baby('pull', 586, 444);
        front(A.red);
        return move(A.red, 516, 372, 310);
      },
      '4.5': () => sway(A.kid, 2.4),
      '4.6': async () => { await tug(487); await tug(541); await tug(508); },
      '4.7': async () => {
        dip(3.8, .02);
        await all(path(A.baby, [[586, 409, 8], [611, 472, 4], [612, 476]], 480),
          path(A.red, [[474, 417, -12], [464, 481]], 490));
        baby('cry'); kid('sulk');
      },
      '4.8': () => { dip(2, .01); return sway(A.baby, 4, 565); },
      '4.9': () => sway(A.kid, 4),
      '4.10': () => { baby('sulk'); return view(521, 298, 1.07); },
      '4.11': () => sway(A.baby, 2, 440),
      '4.12': () => {
        kid('think', 414, 470);
        baby('cry', 603, 476);
        return view(548);
      },
      '4.14': () => sway(A.baby, 1.8, 680),
      '4.16': () => sway(A.baby, 1.8, 680),
      '4.17': () => view(511, 300, 1.1),
      '4.18': () => sway(kid('play', 421, 466), 2, 710),
      '4.19': () => { dip(1.3, .35); return sway(kid('whisper'), 1.6, 760); },
      '4.20': () => { kid('give', 443, 466); },
      '4.21': async () => {
        kid('hug', 448, 465);
        await all(move(A.red, 368, 483), move(A.baby, 512, 474, 880));
        baby('happy');
        await all(sway(A.kid, 3), sway(A.baby, 4));
      },
      '4.22': () => hop(A.baby, 8),
      '4.23': () => {
        kid('play', 398, 461);
        baby('play', 613, 469);
        return all(move(A.red, 467, 473, 655), view(504));
      },
      '4.24': () => sway(kid('think', 407, 470), 2.4, 730),
      '4.25': () => {
        kid('sulk', 407, 470, true);
        front(A.red);
        return path(A.red, [[446, 426, -8], [427, 405], [418, 405]], 795);
      },
      '4.26': () => { dip(); kid('shout', 419, 470); return move(A.red, 419, 391, 315); },
      '4.27': () => hop(baby('happy')),
      '4.28': async () => {
        kid('give', 434, 470);
        baby('play', 593, 471);
        await path(A.red, [[480, 363], [519, 361], [553, 407], [554, 469]], 1295);
      },
      '4.29': () => hop(baby('happy'), 12),
      '4.30': buildRoad,
      '4.31': tunnel,
      '4.32': async () => {
        await wait(310);
        await path(A.red, [[574, 486], [505, 486], [440, 486], [391, 485]], 1590, 'linear');
        blink(387, 460);
        await all(hop(A.baby, 11), hop(A.kid, 10));
      },
    };
// 5장. 세 줄의 장식, 맨 위의 별, 마지막으로 맨 아래에서부터 켜지는 전구.
    const chain = [[310, 206, 105], [310, 290, 165], [310, 378, 225]];
    const ornaments = [
      ['red', 288, 172], ['gold', 332, 184], ['blue', 306, 212],
      ['gold', 269, 242], ['red', 315, 252], ['blue', 362, 249],
      ['red', 241, 315], ['blue', 282, 333], ['gold', 351, 315], ['red', 378, 338],
      ['gold', 230, 382], ['red', 321, 389], ['blue', 397, 384],
    ];
    function decorate(animate = false) {
      chain.forEach(([x, y, w], i) => {
        const a = put('chain' + i, 'tree_chain', x, y, -w);
        if (animate) fade(a.pos, 560 + 150 * i);
      });
      ornaments.forEach(([color, x, y], i) => {
        const a = put('orn' + i, 'orn_' + color, x, y, 29);
        if (animate) {
          a.body.style.opacity = '0';
          const show = () => { a.body.style.opacity = ''; pop(a, 290); };
          if (S.still()) show(); else later(540 + i * 71, show);
        }
      });
    }
    function lightTree(animate = false) {
      const layers = group(T.world, { 'pointer-events': 'none' });
      const defs = element(layers, 'defs', {});
      const light = element(defs, 'radialGradient', { id: 'xt-tree-light' });
      for (const [offset, opacity] of [[0, .94], [.26, .42], [1, 0]]) {
        element(light, 'stop', { offset, 'stop-color': '#ffcd53', 'stop-opacity': opacity });
      }
      const rows = [
        [368, 218, 255, 296, 344, 390], [323, 249, 305, 364],
        [282, 245, 278, 331, 379], [238, 278, 334], [195, 267, 315, 357],
        [153, 303, 333], [122, 304], [63, 310],
      ];
      rows.forEach(([y, ...xs], i) => {
        const row = group(layers);
        xs.forEach((cx, j) => {
          const cy = y + (j % 2 ? -3 : 5);
          element(row, 'circle', { cx, cy, r: i === 7 ? 57 : 28, fill: 'url(#xt-tree-light)' });
          if (i < 7) element(row, 'circle', { cx, cy, r: 4.2, fill: '#fffce1' });
        });
        if (animate && !S.still()) {
          motion(row, [{ opacity: 0 }, { opacity: 0, offset: i * 120 / (i * 120 + 420) },
            { opacity: 1 }], i * 120 + 420);
        }
      });
    }
    function decorated(n, focus, dark) {
      living(n, focus, dark);
      decorate();
      put('star', 'star', 310, 98, -70);
      if (dark) lightTree();
    }
    function treeTime() {
      living(5, 439, true, 1880);
      mom('call', 715, 444);
      kid('stand', 448, 475, true);
      baby('stand', 574, 476);
      put('plant', 'layer_plant', 42, 583, -130);
    }
    let pattern;
    function ring(i) {
      const x = 507 + i * 68;
      const a = put('ring' + i, i % 2 ? 'ring_green' : 'ring_red', x, 239, -80);
      a.im.setAttribute('transform', `rotate(${i % 2 ? 17 : -17} 0 -36)`);
      return pop(a);
    }
    const ringEnd = () => { pattern.querySelector('ellipse').remove(); return ring(4); };
    function repeatPattern() {
      const beats = englishOn() ? [1920, 2860, 3880, 4730] : [2260, 3140, 4080, 5060];
      beats.forEach((ms, i) => later(ms, () => hop(A['ring' + i], 9, 286)));
    }
    async function climb() {
      await all(move(A.star, 528, 373, 415), move(A.baby, 606, 477, 460));
      baby('stand');
      const a = kid('reach_up', 485, 480);
      await all(view(397), path(a, [[459, 385], [441, 398], [408, 302], [401, 315]], 1450),
        path(A.star, [[398, 158], [385, 184], [349, 69], [347, 106]], 1450));
    }
    const tree = {
      '5.2': () => all(sway(A.mom, 2.1), view(574)),
      '5.3': () => all(hop(kid('wow'), 26), hop(baby('clap'), 12)),
      '5.4': async () => {
        const started = performance.now();
        mom('stand', 925, 442);
        kid('stand', 441, 474);
        baby('stand', 825, 474);
        await view(647);
        pattern = group(T.world, { 'pointer-events': 'none' });
        element(pattern, 'rect', { x: 451, y: 145, width: 386, height: 112, rx: 34, fill: '#fff4d8' });
        // 앞 문장이 끝나고 녹음에서 각 색을 말할 때 고리를 하나씩 잇는다. 영어판 재생 속도는 0.9배다.
        const beats = englishOn() ? [2640, 3400, 4330, 5160] : [2450, 3210, 4130, 4900];
        for (const [i, ms] of beats.entries()) {
          if (!S.still()) await wait(Math.max(0, started + ms - performance.now()));
          await ring(i);
        }
        element(pattern, 'ellipse', { cx: 779, cy: 204, rx: 32, ry: 29, fill: 'none',
          stroke: '#8b624a', 'stroke-width': 5, 'stroke-dasharray': '4 10', 'stroke-linecap': 'round' });
      },
      '5.6': ringEnd, '5.8': ringEnd,
      '5.9': async () => {
        pattern.remove();
        await all(...[0, 1, 2, 3, 4].map(i => move(A['ring' + i], 256 + i * 28, 319, 710)), view(413));
        hide('ring0', 'ring1', 'ring2', 'ring3', 'ring4');
        decorate(true);
        await wait(1780);
      },
      '5.10': () => {
        put('stool', 'stool', 375, 475, 172);
        front(A.kid);
        kid('think', 490, 478, true);
        return view(411);
      },
      '5.11': () => {
        kid('stand', 465, 475);
        baby('star', 648, 475);
        return all(view(517, 286, 1.1), pop(put('star', 'star', 592, 350, -63)));
      },
      '5.12': () => all(move(A.star, 542, 357, 670), move(A.baby, 598, 475, 670)),
      '5.13': () => { kid('give', 459, 475); return sway(A.star, 6); },
      '5.14': climb,
      '5.15': async () => {
        await all(view(348), path(A.star, [[330, 69, -9], [310, 98]], 685));
        blink(310, 62, 6);
      },
      '5.16': async () => {
        dip(2.4, .03);
        lightTree(true);
        await wait(1330);
        await all(move(A.baby, 575, 478), move(A.kid, 462, 478, 590));
        kid('wow', 462, 478, true);
        baby('clap');
        hide('stool');
      },
      '5.17': () => view(438),
      '5.18': async () => { kid('stand', 462, 478, true); await wait(1050); },
    };
// 6장. 욕조 속 두 배우는 얼굴과 목 아래의 거품까지만 그린 종이다.
    function bathCall() {
      decorated(6, 492, true);
      mom('call', 722, 453);
      kid('stand', 460, 478, true);
      baby('stand', 579, 478);
    }
    function bathroom(n, focus) {
      stage(n, 'bath', focus);
      snow(502, 47, 262, 56, 10);
      put('sink', 'sink', 284, 483, 217);
      put('tub', 'tub', 551, 480, -364);
    }
    function tub() {
      bathroom(6, 598);
      kid('tub', 483, 346);
      baby('tub', 613, 348);
      front(A.tub);
      put('soap', 'bubble_tub', 772, 449, 133);
    }
    function bubbles(x, y, count) {
      if (S.still()) return;
      for (let i = 0; i < count; i++) later(i * 109, () => {
        const round = element(T.fx, 'circle', { cx: x + i * 43 % 155 - 77, cy: y,
          r: 7 + i * 7 % 12, fill: i % 3 ? '#fffdf2' : '#b5e2fc', 'pointer-events': 'none' });
        // 물방울이 아가의 눈과 입을 덮지 않도록 욕조와 두 얼굴 뒤에서 떠오르게 한다.
        if (A.baby?.key === 'baby_tub') T.world.insertBefore(round, A.kid.pos);
        motion(round, [
          { transform: 'translate(0,0)', opacity: .95 },
          { transform: 'translate(-12px,-56px)', opacity: .93 },
          { transform: 'translate(10px,-123px)', opacity: .84 },
          { transform: 'translate(-9px,-194px)', opacity: 0 },
        ], 1420 + i % 4 * 235, 'linear').then(() => round.remove());
      });
    }
    const bath = {
      '6.1': () => all(sway(A.mom, 2), view(610)),
      '6.2': () => sway(kid('think', 460, 478, true), 6),
      '6.3': () => view(407, 282, 1.07),
      '6.4': async () => { blink(313, 66); await wait(650); turn(A.kid, false); await view(668); },
      '6.5': () => exclaim(),
      '6.6': async () => {
        mom('stand', 674, 445);
        await all(move(kid('run'), 898, 404, 1430), view(787, 280, 1, 1320));
        hide('kid');
      },
      '6.7': async () => {
        await move(baby('run'), 901, 404, 1030);
        hide('baby');
      },
      '6.8': () => view(650),
      '6.10': async () => {
        await sway(A.soap, 12);
        bubbles(543, 341, 11);
        await all(hop(A.kid, 8), hop(A.baby, 12), view(550, 284, 1.1));
      },
      '6.11': () => pop(put('hat', 'foam_a', 480, 258, -104)),
      '6.12': () => pop(put('beard', 'foam_b', 606, 373, -84)),
      '6.13': () => all(sway(A.kid, 3.4), sway(A.hat, 4)),
      '6.14': () => {
        bubbles(611, 364, 9);
        return all(hop(A.baby, 14), hop(A.beard, 14));
      },
    };

    // 7장. 세면대까지 같은 욕실을 가로지른다. 거울에는 세면대 뒤의 두 얼굴만 비춘다.
    function brushing() {
      bathroom(7, 630);
      put('tub', 'tub', 783, 480, -355);
      put('step1', 'stool', 404, 507, -130);
      put('step2', 'stool', 533, 506, -123);
      kid('pj_think', 403, 438);
      baby('pj', 536, 440);
      put('green', 'brush_green', 225, 337, 107);
      put('orange', 'brush_orange', 249, 336, 97);
      put('cup', 'toothcup', 238, 342, -62);
    }
    const brushAt = (name, x, y, rot) => {
      const a = A[name];
      front(a);
      // 회전 중심은 손잡이의 끝. 솔이 입으로 오도록 한다.
      a.im.setAttribute('transform', `rotate(${rot})`);
      return path(a, [[x - 87, y - 42], [x, y]], 790);
    };
    function scrub(a) {
      return motion(a.body, [0, -8, 7, -6, 6, 0, -5, 5, 0, -6, 5, -6, 5, 0].map((dx, i) => ({
        transform: `translate(${dx}px,${i === 13 ? 0 : i < 5 ? -4 : i < 9 ? 5 : 1}px)`,
      })), 2290, 'linear');
    }
    function reflection() {
      const clip = element(T.bg, 'clipPath', { id: 'xt-mirror' });
      element(clip, 'rect', { x: 122, y: 109, width: 344, height: 178, rx: 42 });
      const g = group(T.bg, { 'clip-path': 'url(#xt-mirror)', opacity: .87 });
      image(g, 'kid_pj_shout', 178, 124, 106, 213);
      image(g, 'baby_pj', 294, 158, 95, 173);
      fade(g, 540);
      later(530, () => { blink(239, 202); blink(345, 228); });
    }
    const teeth = {
      '7.1': () => view(413, 280, 1, 1040),
      '7.2': () => hop(A.kid, 29, 525),
      '7.3': () => {
        turn(A.kid, true);
        blink(233, 240, 3);
        return view(363, 292, 1.09);
      },
      '7.4': () => sway(A.kid, 3),
      '7.5': () => { return brushAt('orange', 489, 406, 25); },
      '7.6': () => { dip(); kid('pj_shout', 403, 438); return view(451, 304, 1.09); },
      '7.7': () => all(hop(A.kid, 16), hop(A.baby, 16), hop(A.orange, 16)),
      '7.8': () => { kid('pj_brush'); return brushAt('green', 339, 380, 24); },
      '7.9': () => all(scrub(A.orange), scrub(A.green)),
      '7.10': async () => {
        A.orange.im.removeAttribute('transform'); A.green.im.removeAttribute('transform');
        front(A.cup);
        turn(A.baby, false);
        await all(move(A.green, 225, 337, 620), move(A.orange, 249, 336, 620),
          view(395), sway(A.kid, 4, 640), sway(A.baby, 4, 640));
        bubbles(294, 337, 4);
      },
      '7.11': () => sway(kid('pj_shout'), 3),
      '7.12': () => hop(A.baby, 12),
      '7.13': () => { reflection(); return view(379, 259, 1.11); },
    };

    // 8~9장. 주문을 다 한 다음에야 잠든 표정으로 넘어간다.
    function winter(n) {
      stage(n, 'window', 515);
      snow(130, 21, 748, 469, 55);
    }
    const night = {
      '8.3': () => view(518, 251, 1.09, 2300),
      '8.5': () => view(486, 275, 1.11, 2850),
      '8.6': () => view(516, 280, 1, 2540),
      '8.7': () => { later(1170, () => blink(367, 134, 3)); },
      '8.8': () => S.nightPage('bed'),
      '9.3': () => view(520, 294, 1.07, 1450),
      '9.4': () => S.nightPage('santa'),
      '9.10': () => dip(3.5, .08),
      '9.11': () => {
        const prev = T.fx.firstElementChild?.cloneNode(true);
        winter(9);
        if (!prev) return;
        T.fx.appendChild(prev);
        return motion(prev, [{ opacity: 1 }, { opacity: 0 }], 1200).then(() => prev.remove());
      },
    };
// 10장. 손으로 여는 것은 보라색 상자 하나. 아가는 작은 상자를 스스로 연다.
    function christmas() {
      decorated(10, 475, false);
      put('big', 'gift_big', 360, 492, -209);
      put('little', 'gift_small', 523, 492, -78);
      toys();
    }
    async function unwrap() {
      put('big', 'gift_open', 360, 492, -203);
      const lid = put('lid', 'gift_lid', 360, 429, -209);
      await path(lid, [[351, 329, -12], [282, 284, -35], [214, 364, -63], [175, 497, -78]], 1090);
      hide('lid');
    }
    const gifts = {
      '10.2': async () => {
        await all(move(kid('pj_run', 949, 462), 626, 462, 1240),
          move(baby('pj', 999, 478), 740, 478, 1520), view(607));
        kid('pj_kneel');
      },
      '10.3': () => view(450),
      '10.4': () => hop(A.kid, 13),
      '10.6': unwrap,
      '10.7': async () => {
        const a = put('track', 'track', 360, 466, 192);
        front(A.big);
        await all(move(a, 360, 399, 650), pop(a, 590));
        blink(354, 211);
      },
      '10.8': async () => {
        hide('big');
        kid('pj_joy', 641, 476);
        await all(move(A.track, 364, 484), view(563), hop(A.kid, 24, 420));
        await hop(A.kid, 40, 575);
      },
      '10.9': async () => {
        kid('pj_shout', 475, 470);
        baby('pj_play', 665, 471);
        await move(A.little, 590, 485, 440);
        hide('little');
        await pop(car('blue', 602, 416, true), 425);
      },
      '10.10': () => all(hop(A.baby, 9), hop(A.blue, 9)),
      '10.11': async () => {
        kid('pj_kneel', 330, 465, true);
        baby('pj_play', 683, 472);
        await all(move(A.track, 151, 478), view(505));
        await pop(put('letter', 'letter', 502, 270, -292), 610);
      },
      '10.12': () => { blink(512, 125); },
      '10.13': () => { blink(569, 227); return hop(A.baby); },
      '10.14': () => sway(A.letter, 1.3, 990),
    };

    // 11장. 노란 출발대는 차 한 대 크기다. 양쪽 손에서 같은 자리를 서로 내준다.
    const startX = 494, startY = 306, endY = 496;
    const hand = { red: [422, 381], blue: [580, 395] };
    function race() {
      decorated(11, 500, false);
      kid('pj_sit', 352, 473);
      baby('pj_play', 641, 471);
      put('track', 'track', 500, endY, 204);
      car('red', ...hand.red);
      car('blue', ...hand.blue, true);
    }
    // 노란 도로의 실제 중심선 비율. 뒤를 돌 때에는 파란 기둥으로 차를 잠시 가린다.
    async function lap(which, finishX) {
      const a = A[which], track = A.track;
      const leg = (left, ms, points) => {
        turn(a, left);
        return path(a, points.map(([u, v, angle = 0, s = .8]) =>
          [track.x + (u - .5) * track.w, track.y - (1 - v) * track.h, angle, s]), ms, 'linear');
      };
      const back = async (v, end) => {
        await leg(false, 196, [[.25, v], [.36, v, 0, .65], [.48, v, 0, .05]]);
        await leg(false, 174, [[.55, v, 0, .05], [.64, v + .01, 4, .55], [.71, end, 15]]);
      };
      await leg(false, 395, [[.61, .1, 12], [.77, .16, 16], [.83, .23, 13]]);
      await leg(true, 558, [[.76, .3, -15], [.58, .36, -10], [.33, .4, -5], [.17, .39, 2], [.14, .34, 6]]);
      await back(.29, .5);
      await leg(false, 222, [[.78, .55, 18], [.79, .61, 14]]);
      await leg(true, 542, [[.67, .67, -16], [.43, .73, -9], [.21, .72, 4], [.14, .68, 12]]);
      await back(.61, .8);
      await leg(false, 311, [[.78, .84, 18], [.83, .93, 16], [.9, .99, 7, .96]]);
      await move(a, finishX, 511, 315);
    }
    async function takeTurns(first, second) {
      turn(A[first], false);
      await move(A[first], startX, startY, 385);
      const roll = lap(first, 680);
      await wait(658);
      turn(A[second], false);
      await move(A[second], startX, startY, 338);
      await all(roll, lap(second, 596));
    }
    const playCars = {
      '11.1': () => { blink(startX, startY - 13, 3); },
      '11.2': () => path(A.red, [[446, 328, -11], [469, 294], [startX, startY]], 966),
      '11.3': () => hop(A.baby, 10),
      '11.4': () => move(A.blue, 568, 307, 690),
      '11.5': async () => { await wait(290); await move(A.red, ...hand.red, 716); },
      '11.6': () => sway(A.kid, 2.8, 660),
      '11.7': () => takeTurns('blue', 'red'),
      '11.8': async () => {
        await all(path(A.red, [[445, 478], [393, 362], [427, 308]], 839),
          path(A.blue, [[630, 386], [579, 287], [startX, startY]], 733));
      },
      '11.9': async () => { await wait(270); await move(A.blue, ...hand.blue, 715); },
      '11.10': () => takeTurns('red', 'blue'),
      '11.11': () => all(hop(A.kid, 8), hop(A.baby, 10), move(mom('clap', 1000, 456), 771, 456, 1050)),
      '11.12': () => {
        kid('pj_shout', 360, 484); front(A.kid);
        return all(sway(A.mom, 2), view(496));
      },
      '11.14': () => {
        blink(353, 228, 5);
        return hop(kid('pj_joy'), 32, 640);
      },
      '11.15': () => hop(baby('pj'), 18, 520),
      '11.16': async () => {
        snow(57, 56, 162, 144, 28);
        await view(286, 260, 1.11, 2150);
        await wait(630);
      },
    };

    const setup = [null, room, breakfast, daycare, share, treeTime, bathCall, brushing,
      () => winter(8), () => winter(9), christmas, race];
    const poses = { ...dressing, ...meals, ...tower, ...sharing, ...tree, ...bath, ...teeth, ...night, ...gifts, ...playCars };
    const interact = {
      '1.15': prompt => S.choose(prompt, [
        ['stripe', 'sock_stripe'], ['star', 'sock_star', text['1.17']], ['dot', 'sock_dot', text['1.18']],
      ], 'stripe', 688, 438, 96),
      '4.13': prompt => S.choose(prompt, [
        ['sad', 'baby_face_sad'], ['happy', 'baby_face_happy', text['4.15']],
      ], 'sad', 600, 180, 120),
      '5.5': prompt => S.choose(prompt, [
        ['red', 'ring_red'], ['green', 'ring_green', text['5.7'], repeatPattern],
      ], 'red', 646, 353, 110),
      '6.9': prompt => S.tap(A.soap, prompt),
      '10.5': prompt => S.tap(A.big, prompt),
      '11.13': prompt => S.tap(A.kid, prompt),
    };
    // 읽어 주기와 놀이에서 같은 효과와 동작을 쓴다. 긴 동작만 대사와 나란히 기다린다.
    let action;
    const acts = {
      set(n) { setup[+n](); },
      carol: S.carol,
      snd: S.snd,
      quiet: ms => wait(+ms),
      bath: () => T.sceneCard(XT_STEPS.cards[5], tub),
      pose(key) {
        T.world.setAttribute('data-line', key);
        action = poses[key]?.();
      },
      cut: name => document.hidden ? undefined : T.cutImage(src('cut_' + name), { hold: T.reading() ? 4000 : 2450 }),
    };
    async function perform(list) {
      for (const v of list || []) {
        const [name, ...args] = v.split(':');
        await acts[name](...args);
      }
    }
    const say = (line, options) => all(T.say(line, options), action);
    function turnPage(label, change) {
      if ([4, 5, 6, 10].includes(S.scene)) {
        const dusk = S.scene === 4;
        change();
        return dusk && S.crossfade;
      }
      return T.sceneCard(label, change);
    }
    S.preload(XT_STEPS);
    T.director(null);
    T.faces({ child: () => A.kid, baby: () => A.baby, friend: () => A.friend, mom: () => A.mom });
    T.faceArt({
      child: src('rc_child_face'),
      baby: () => src(A.baby?.key === 'baby_cry' ? 'baby_face_sad' : 'baby_face_yum'),
    });
    try {
      if (T.reading()) return await T.readPlay.call({ ...T, say, sceneCard: turnPage }, acts);
      for (let n = 1; n <= XT_STEPS.cards.length; n++) {
        const change = () => { acts.set(n); };
        if (n === 1) change();
        else await turnPage(XT_STEPS.cards[n - 1], change);
        await perform(XT_STEPS.enter[n]);
        if (n === 1) await T.curtain(true);
        for (const line of XT_STEPS.lines) {
          if (!line.key.startsWith(n + '.') || ['star', 'dot', 'again'].includes(line.interaction)) continue;
          await perform(line.before);
          if (line.interaction === 'ask') {
            await action;
            await interact[line.key](line.text);
          } else await say(line.text);
          await perform(line.after);
        }
      }
      return '내가 먼저 손을 내밀면 같이 놀 수 있어요.';
    } finally { S.finish(); }
  }
  Tale.mount({ title: '산타 할아버지가 선물 준대!', subtitle: '', read: true, run });
})();
