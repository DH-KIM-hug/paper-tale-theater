/* 동화별 제목 그림. 홈 카드부터 펼쳐지는 표지까지 같은 파일과 같은 자리를 쓴다.
   편집 후 검수는 tools/brand/titles/shelf/ 에서 한다. */
window.PTLettering = (() => {
  // 표지 안 제목의 가로 중심 x, 위쪽 y, 최대 너비, 최대 높이 (%). 투명한 위 여백도 포함한다.
  const boxes = {
    patjuk: [57.4, 1.9, 70, 31.2],
    frog: [50, 0.25, 79, 31.3],
    rabbit: [46.8, 2.5, 52, 39.5],
    sunmoon: [50, -2.7, 78.5, 35],
    sun_wind: [50, 2.6, 74, 24.8],
    turnip: [51, 2.5, 78, 29.4],
    lion_mouse: [48, -1.8, 82, 32.3],
    fox_crane: [49.6, 0.6, 78, 29.3],
    goldilocks: [49.7, -4, 91, 39],
    bremen: [23.8, 1.8, 41, 34.2],
    ant_grasshopper: [49.6, -1.3, 83, 33.7],
    ugly_duckling: [49.8, 1.47, 84, 34.5],
    three_pigs: [51.5, -4.2, 71.6, 36],
    wolf_goats: [51.6, 0.2, 73, 30.6],
    kongjwi: [50, 1.5, 72, 28.2],
    kkultteok: [49.4, 3.9, 61, 28],
    hansel: [48.6, -0.3, 83, 31],
    cinderella: [49.4, 1.45, 76, 27.4],
    heungbu: [35.8, 2.9, 61.4, 27.5],
    red_hood: [46.8, 3.1, 64, 28.8],
    magpie: [54.7, 0.25, 55, 35.9],
    magic_jar: [51.3, 1.3, 79, 28.5],
    byeoljubu: [66.9, 3.5, 49, 44.8],
    snow_white: [54.4, 2.1, 74, 24.5],
    little_mermaid: [50.1, 2.8, 70.5, 31.5],
    beauty_beast: [49.7, 1.4, 82, 25.1],
    red_car: [49.8, 1.55, 78, 37],
    unicorn: [57.3, 2.05, 74, 24.3],
    witch_candy: [25.9, 1.1, 45.4, 32.9],
    red_hen: [50, 1, 77, 29],
    princess_pea: [50, 5.6, 77, 25.4],
    rapunzel: [35.8, -0.1, 49.4, 35],
    frog_prince: [55.7, 1.6, 82, 28.4],
    sleeping_beauty: [54.7, -0.55, 67, 41.4],
    nutcracker: [49.7, -0.3, 81, 34.4],
    night_before: [46.1, -1.2, 67.5, 32],
    gingerbread: [50, 0.7, 80.4, 31],
    elves_shoemaker: [58.3, 0.35, 74.5, 31],
  };
  const vector = new Set(['rabbit', 'princess_pea']);
  const pale = new Set([
    'sunmoon', 'goldilocks', 'bremen', 'ugly_duckling', 'kkultteok', 'cinderella', 'magpie',
    'snow_white', 'little_mermaid', 'unicorn', 'witch_candy', 'night_before', 'elves_shoemaker',
  ]);

  function src(id, english) {
    if (!english && Object.prototype.hasOwnProperty.call(boxes, id)) {
      return `assets/thumbs/letters/${id}.${vector.has(id) ? 'svg' : 'webp'}?v=1`;
    }
    return `assets/thumbs/${id}_lt${english ? '_en' : ''}.webp?v=c2`;
  }

  // 책이 열릴 때는 홈에서 받은 절대 URL을 쓴다. 이전 표지와 영어판도 그 파일에 맞춰 배치한다.
  function book(url) {
    const match = /(?:^|\/)thumbs\/letters\/([a-z_0-9]+)\.(?:svg|webp)(?:[?#]|$)/.exec(url);
    return match && Object.prototype.hasOwnProperty.call(boxes, match[1]) ? match[1] : '';
  }

  function cardStyle(url) {
    const [x, y, w, h] = boxes[book(url)] || [50, 3, 84, 36];
    return `left:${x}%;top:${y}%;max-width:${w}%;max-height:${h}%;`;
  }

  // 밤하늘 위의 밝은 글자는 크림색 제목 쪽에서 획의 가장자리를 살린다.
  function paperStyle(url) {
    return pale.has(book(url)) ? 'filter:drop-shadow(0 1px 1px #28223bba) drop-shadow(0 2px 3px #28223b50);' : '';
  }

  function bannerClass(url) {
    const id = book(url);
    if (!id) return '';
    // ‘미운’과 ‘공장’은 어두워서, 배너 배경 위에서는 밝은 쪽지를 받친다.
    return pale.has(id) && id !== 'ugly_duckling' && id !== 'kkultteok' ? 'lt-pale' : 'lt-deep';
  }

  return { src, cardStyle, paperStyle, bannerClass };
})();
