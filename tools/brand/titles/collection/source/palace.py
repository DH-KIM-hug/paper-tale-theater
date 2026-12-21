"""Tall and high-contrast titles, with the white space cut away around the faces."""
from lettering import title as T, word as W
import drawn as D

titles = {
    'cinderella': (
        '단정하게 걸어오다가 마지막 ‘라’의 세로획만 무도회에서 한 바퀴 돌아요.',
        T((46.8,4.5,62,22.1),
          W('신데렐라',None,['fff3d7','fff3d7','fff3d7','ffd17c'],0,4,463,113,
            gap=[11,12,12],custom={0:D.glass_sin,1:D.glass_de,2:D.glass_rel,3:D.glass_ra},
            rise=5,arch=8,slant=3,grow=.65)),
        T((47.2,5.3,70,22.9),
          W('Cinderella','playfairdisplay',['ffd17c']+['fff3d7']*9,0,4,627,110,weight=770,
            adjust={0:(-3,3,0,.91,1.04)},custom={0:D.glass_C},track=.8,arch=6,rise=5))
    ),
    'little_mermaid': (
        '앞의 ‘인’과 마지막 ‘주’ 아래로 두 물결이 차례로 밀려와요.',
        T((50,4.9,64.9,25.9),
          W('인어공주',None,['fff1cd','fff1cd','ffcca5','ffcca5'],0,2,485,112,
            gap=[21,16,13],custom={0:D.water_in,1:D.water_eo,2:D.water_gong,3:D.water_ju},
            wave=-6,slant=4,grow=.42)),
        T((50.6,6,76,22.8),
          W('The Little','alegreya:Italic','fff3d6',0,25,310,76,weight=780,wave=6),
          W('Mermaid','berkshireswash','ffd8b8',334,4,464,114,track=.3,wave=-10))
    ),
    'snow_white': (
        '하얀 글자의 모서리는 왕관처럼 각지게 깎고, 테두리에는 사과의 붉은빛을 담았어요.',
        T((51.7,5.9,55.4,21.6),
          W('백설',None,'fff7e3',0,7,214,105,gap=12,rise=8,custom={0:D.snow_baek,1:D.snow_seol}),
          W('공주','hahmlet','fff7e3',225,-1,218,106,weight=900,gap=9,rise=-7),
          rim=4.9,edge='8a2133'),
        T((52.3,6.4,64,19.6),
          W('Snow','playfairdisplay','fff7e3',0,0,319,111,weight=860,arch=6,track=.9),
          W('White','playfairdisplay','fff7e3',342,-3,367,113,weight=860,arch=6,track=.9),
          rim=5.9,edge='8a2133')
    ),
    'beauty_beast': (
        '‘미녀’의 가는 획과 ‘야수’의 넓은 어깨가 작은 ‘와’를 사이에 두고 나란히 서요.',
        T((50,4.3,65,20.7),
          W('미녀','songmyung','87233b',0,7,220,106,gap=7,grow=1.1,slant=3),
          W('와','notoserifkr','353049',239,49,64,65,weight=780),
          W('야수','blackhansans','1a2c49',323,-4,268,119,gap=12,custom={1:D.beast_su}),rim=3.7),
        T((50,5.1,77,18.9),
          W('Beauty','alegreya:Italic','8d223b',0,6,374,132,weight=850,track=1.6,adjust={5:(6,0)}),
          W('and the','alegreya','342d43',396,39,210,68,weight=740),
          W('Beast','alfaslabone','1c2e4b',628,4,359,104),rim=4.2)
    ),
    'princess_pea': (
        '‘두’와 ‘콩’의 반듯한 가로획을 층층이 포개고 그 아래 작은 ㅇ을 남겼어요.',
        T((49,5.7,65,23.6),
          W('완두콩','dohyeon','305139',0,15,326,93,gap=12,grow=.4,custom={1:D.pea_du,2:D.pea_kong}),
          W('공주','notoserifkr','862b47',360,-2,210,111,weight=860,gap=5,rise=-3)),
        T((51.8,3.7,62,26.5),
          W('The','alegreya','784059',0,25,123,55,weight=830),
          W('Princess','fraunces','85304d',146,0,388,86,weight=810,axes={'opsz':57,'SOFT':40}),
          W('and the','alegreya','704157',85,137,186,50,weight=820),
          W('Pea','fraunces','274e37',292,111,192,84,weight=910,axes={'opsz':74,'SOFT':96}))
    ),
    'frog_prince': (
        '‘개구리’가 한 번 통통 뛰어올랐다가 금빛 ‘왕자’ 옆에 내려앉아요.',
        T((52,3.6,66.5,23),
          W('개구리','jua','145438',0,24,276,91,gap=13,grow=1.8,
            adjust={0:(0,0,-5),1:(2,-23,4,1.02,1.09),2:(3,-4,7)}),
          W('왕자','hahmlet','85450c',316,10,217,103,gap=10,weight=900,custom={0:D.jump_wang}),rim=4.4),
        T((51.9,4.8,69,22),
          W('The','fredoka','145438',0,45,108,51,weight=650),
          W('Frog','fredoka','145438',127,-1,231,125,weight=690,arch=17,track=.8),
          W('Prince','dmserifdisplay','82410e',392,9,322,95,grow=.6),rim=5.4)
    ),
    'sleeping_beauty': (
        '첫 줄의 끝을 천천히 내리고 ‘주’의 세로획을 안쪽으로 감아 눈을 살며시 감는 모습을 그렸어요.',
        T((52.6,5.1,55,32.5),
          W('잠자는','gowunbatang:Bold','62354b',0,0,270,87,gap=6,grow=2.5,arch=-6),
          W('숲속','gowunbatang:Bold','395038',297,7,179,87,gap=7,grow=2.25),
          W('의','gowunbatang:Bold','395038',489,30,64,67,grow=1.7),
          W('공주','notoserifkr','842a47',239,103,256,121,weight=850,gap=10,
            custom={1:D.sleep_ju},arch=-8,rise=-5)),
        T((51.6,4.7,53.4,32),
          W('The','alegreya:Italic','674354',0,27,137,60,weight=730),
          W('Sleeping','alegreya:Italic','414b34',154,0,399,112,weight=780,arch=-6),
          W('Beauty','alegreya:Italic','852947',223,131,366,132,weight=890,track=1.6,arch=-8,adjust={5:(7,0)}))
    )
}
