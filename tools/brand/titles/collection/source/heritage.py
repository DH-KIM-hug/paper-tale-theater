"""Korean tales. Spacing follows the particular illustrated sky on each cover."""
from lettering import title as T, word as W
import drawn as D

titles = {
    'sunmoon': (
        '‘해’에서 ‘달’을 지나 ‘오누이’로 갈수록 동아줄을 타듯 글자가 올라가요.',
        T((50.3,5.2,79,23.7),
          W('해',None,'ffb54d',0,37,108,111,custom={0:D.sun}),
          W('와','notoserifkr','fff2d8',121,79,62,63,weight=850),
          W('달',None,'ffdf91',209,21,103,109,custom={0:D.moon}),
          W('이','notoserifkr','fff2d8',324,52,59,70,weight=850),
          W('된','notoserifkr','fff2d8',411,44,69,73,weight=850),
          W('오누이','notoserifkr','fff2d8',505,13,292,100,weight=850,gap=10,rise=14,arch=3)),
        T((50,6.1,81,23),
          W('The','alegreya','fff1db',0,72,115,64,weight=800),
          W('Sun','yesevaone','ffb759',128,19,208,111,rise=11),
          W('and the','alegreya','fff1db',358,50,205,59,weight=800,rise=11),
          W('Moon','yesevaone','ffe6a7',583,3,314,91,rise=6,arch=6))
    ),
    'kongjwi': (
        '이름 끝에 똑같은 ‘쥐’가 들려요. 두 이름이 살짝 마주 보게 놓았어요.',
        T((52.7,5.8,64,23.1),
          W('콩쥐','hahmlet','285239',0,1,193,99,weight=860,gap=7,rise=4,arch=4,
            adjust={0:(0,1,-4),1:(0,0,2)}),
          W('팥쥐','hahmlet','962932',221,1,192,99,weight=860,gap=7,rise=-5,arch=4,
            adjust={0:(0,0,-2),1:(0,1,4)})),
        T((51.4,5.7,79,23.8),
          W('Kongjwi','alegreya','285239',0,5,337,113,weight=880,arch=9),
          W('and','alegreya:Italic','66432b',355,34,93,52,weight=780),
          W('Patjwi','alegreya','922535',469,5,278,113,weight=880,arch=9))
    ),
    'heungbu': (
        '제비가 날아가는 쪽으로 두 번 나오는 ‘부’의 가로획을 길게 뻗었어요.',
        T((40.4,4.1,66.5,24.7),
          W('흥부','hahmlet','143e49',0,24,233,102,weight=840,gap=9,rise=9,custom={1:D.swallow_bu}),
          W('와','hahmlet','233547',243,52,66,60,weight=760),
          W('놀부','hahmlet','963226',324,10,230,105,weight=900,gap=9,rise=18,
            custom={1:D.swallow_bu},adjust={1:(0,-4,-3,1,1.04)}), rim=3),
        T((42.6,4.5,73,23.2),
          W('Heungbu','almendra:Bold','173d44',0,12,376,118,rise=11),
          W('and','alegreya:Italic','203240',395,33,109,59,weight=790),
          W('Nolbu','almendra:Bold','8e271d',525,7,265,88,rise=11),rim=3.9)
    ),
    'magpie': (
        '‘은혜 갚은’이 조용히 시작해요. ‘까치’의 끝은 밤에 울리는 종소리처럼 퍼져요.',
        T((45.2,5.2,72,33.5),
          W('은혜','songmyung','fff4d6',0,2,161,82,gap=7,grow=.9),
          W('갚은','songmyung','fff4d6',180,1,157,82,gap=8,grow=.9),
          W('까치','hahmlet','ffd177',300,96,241,111,gap=10,weight=880,rise=17,
            adjust={0:(0,0,-2),1:(0,-6,5,1,1.15)})),
        T((45.5,5.4,72,32.3),
          W('The','literata','fff4d6',0,27,109,51,weight=810),
          W('Grateful','literata','fff4d6',121,0,335,78,weight=810,axes={'opsz':42}),
          W('Magpie','literata','ffd177',274,98,431,135,weight=870,axes={'opsz':32},rise=15,arch=9))
    ),
    'magic_jar': (
        '‘항아리’의 둥근 ㅇ과 양쪽으로 벌어지는 세로획에 항아리의 볼록한 배를 담았어요.',
        T((52,5.3,71,23.7),
          W('요술','jua','8e351e',0,0,165,78,gap=7,grow=.6,arch=-7),
          W('항아리','jua','542b27',188,3,331,101,gap=10,arch=-11,custom={1:D.jar_a,2:D.jar_ri},
            adjust={0:(0,0,-4),2:(0,-2,2)})),
        T((51.6,4.5,69,23.8),
          W('The','fraunces','80341f',0,14,113,58,weight=780),
          W('Magic','fraunces','8e351e',139,0,340,113,axes={'SOFT':95,'opsz':77},weight=890,arch=-10),
          W('Jar','fraunces','542b27',501,0,173,103,axes={'SOFT':95,'opsz':88},weight=890,rise=8))
    ),
    'byeoljubu': (
        '굵은 기둥을 세우고 ‘전’의 받침을 물결처럼 들어 올렸어요.',
        T((69.8,6.5,52,28),
          W('별주부전','hahmlet','123956',0,3,427,116,weight=900,gap=[8,10,8],wave=-5,custom={3:D.sea_jeon},
            adjust={0:(0,-2,-2,1,1.05),3:(1,1,2)}),rim=3.6),
        T((69.4,5.8,52.5,34.2),
          W('The','calistoga','163b50',0,31,103,48),
          W('Rabbit','calistoga','123453',121,3,278,79,arch=6),
          W('and','calistoga','163b50',417,29,97,50),
          W('the','calistoga','163b50',15,105,91,48),
          W('Terrapin','calistoga','10413c',117,96,391,102,wave=6),rim=3.8)
    )
}
