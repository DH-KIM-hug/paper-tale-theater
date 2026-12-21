from lettering import title as T, word as W
import drawn as D

titles = {
    'goldilocks': (
        '골디락스의 이름을 부드러운 곡선으로 쓰고, 곰 가족은 큰 글자부터 작은 글자까지 차례로 놓았어요.',
        T((50,5.6,87,22.2),
          W('골디락스','notoserifkr','ffd477',0,8,374,92,weight=900,gap=7,arch=8,grow=1),
          W('와','notoserifkr','fff0ce',382,44,56,52,weight=840),
          W('곰','jua','fff5da',468,-6,110,112,grow=1.6),
          W('세','jua','fff5da',613,11,91,91,grow=1.75),
          W('마리','jua','fff5da',741,25,162,76,gap=7,grow=1.05)),
        T((49,4.7,87,26.4),
          W('Goldilocks','fraunces','ffd67f',0,6,476,117,axes={'opsz':82,'SOFT':93},weight=890,arch=5),
          W('and the','literata','fff1d1',505,7,198,62,weight=810),
          W('Three','calistoga','fff5dc',511,85,237,95),
          W('Bears','calistoga','fff5dc',768,97,218,80,rise=-4))
    ),
    'bremen': (
        '한 층씩 쌓인 동물들 옆에서 두 줄의 글자가 높낮이를 바꾸며 노래해요.',
        T((20.3,5.3,33.7,36.5),
          W('브레멘','dohyeon','fff1cd',0,18,313,99,gap=13,grow=1.7,
            custom={0:D.band_b},adjust={0:(1,-9,-6),1:(0,3,1),2:(0,-12,-3)}),
          W('음악대','blackhansans','ffb955',32,147,345,117,gap=14,
            custom={1:D.band_ak},adjust={0:(-2,0,4),1:(0,-9,-3),2:(3,2,4)})),
        T((20.9,4.8,32.6,34.2),
          W('The','breeserif','fff3d5',0,22,120,64),
          W('Bremen','ranchers','fff3d5',140,0,299,86,track=1.3,rise=5),
          W('Town','ranchers','ffc464',66,102,292,96,track=2,arch=4),
          W('Musicians','ranchers','ffb655',50,232,398,93,track=1,wave=3))
    ),
    'ugly_duckling': (
        '‘미운’은 작게 시작해요. ‘오리’의 마지막 획이 잔물결처럼 돌아 나와요.',
        T((50,6.4,72,26.6),
          W('미운','gowunbatang:Bold','344464',0,30,151,66,gap=6,grow=1.9),
          W('아기','songmyung','253f60',176,13,183,89,gap=4,grow=1.7,arch=-4),
          W('오리',None,'17385d',383,0,222,108,gap=10,custom={0:D.duck_o,1:D.duck_ri},
            rise=9),rim=1.4),
        T((50,7.5,73.8,26),
          W('The','alegreya','30405d',0,25,106,55,weight=790),
          W('Ugly','alegreya','30405d',123,13,192,90,weight=820),
          W('Duckling','berkshireswash','17385d',337,0,425,127,track=.2,arch=-6),rim=2.2)
    ),
    'three_pigs': (
        '짚집에서 벽돌집까지, ‘아기’에서 ‘삼형제’로 갈수록 획이 단단하고 두꺼워져요.',
        T((50.5,3.5,76,18),
          W('아기',None,'8f2d48',0,13,164,78,gap=9,rise=6,custom={0:D.little_a,1:D.little_gi},adjust={0:(0,-1,-5),1:(3,0,-4)}),
          W('돼지','notosanskr','a32433',196,-7,194,96,weight=870,gap=9,arch=10),
          W('삼형제','dohyeon','7b1830',429,-7,337,101,gap=10,rise=-15,custom={0:D.pig_three,1:D.brick},adjust={1:(0,0,2),2:(2,0,3)}),rim=4.1),
        T((50,4.9,76,15.6),
          W('The','geologica','843736',0,34,117,60,weight=660),
          W('Three','geologica','8f333c',141,15,247,79,weight=780),
          W('Little','geologica','9a3246',413,9,236,85,weight=850),
          W('Pigs','geologica','8c2037',673,-4,252,125,weight=900),rim=5.4)
    ),
    'wolf_goats': (
        '늑대는 뾰족한 획으로 다가오고, 동그란 ‘아기 염소’는 양쪽 그림 사이에 옹기종기 모여요.',
        T((48.3,3.1,59,34.5),
          W('늑대','hahmlet','323044',0,6,227,117,weight=900,gap=5,slant=9,rise=7),
          W('와','hahmlet','3d364a',236,48,62,65,weight=850),
          W('일곱','jua','803828',324,21,180,84,gap=8,grow=.6),
          W('마리','jua','803828',537,21,171,84,gap=8,grow=.6),
          W('아기','jua','67332a',230,137,222,105,gap=8,grow=1.45,arch=6),
          W('염소','jua','67332a',487,135,221,108,gap=7,grow=1.3,arch=7)),
        T((47.2,3.7,60,33),
          W('The','alegreya','363040',0,26,109,61,weight=810),
          W('Wolf','grenzegotisch','343046',128,0,209,99,weight=880,track=.5),
          W('and the','breeserif','71322a',362,30,190,56),
          W('Seven','fredoka','783327',193,117,261,92,weight=670),
          W('Kids','fredoka','783327',478,107,202,102,weight=680,rise=9))
    ),
    'red_hen': (
        '꼿꼿하게 선 ‘빨간’과 갓 구운 빵처럼 도톰한 ‘암탉’이 만나요.',
        T((51,5.8,57.2,23.8),
          W('빨간','dohyeon','ad2319',0,5,217,104,gap=10,grow=.55,rise=6,custom={0:D.hen_red},
            adjust={0:(0,0,-4),1:(0,2,1)}),
          W('암탉','jua','203959',244,12,207,93,gap=9,grow=.5,arch=6),rim=4),
        T((50.5,5.5,72,22.7),
          W('The Little','breeserif','25354a',0,37,268,56,grow=.6),
          W('Red','caprasimo','a8201d',285,-2,201,97,rise=9),
          W('Hen','caprasimo','203757',502,6,212,86,arch=5),rim=4.6)
    )
}
