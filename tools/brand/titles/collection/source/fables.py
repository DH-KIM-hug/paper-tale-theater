"""Animals in motion. A title is made from groups of letters, laid out in ink coordinates."""
from lettering import title as T, word as W
import drawn as D

# The last vowel in '리' springs to the right. The wide '거' stays near the ground.
spring_ri = """
M10 7H49Q60 7 60 18V47Q60 57 50 57H25V76Q42 76 58 70C69 67 74 82 61 87
Q38 95 12 93Q4 92 4 84V50Q4 41 14 41H39V24H10C-2 24 -2 7 10 7Z
M72 13C72 0 97 -3 96 12C93 37 105 72 89 95C81 106 64 99 70 87C77 74 71 38 72 13Z
"""
tortoise = """
M3 13H56Q61 13 61 20V45Q61 85 4 89L0 70Q37 67 37 43V33H3Z
M77 4H99V98H77V58H63V39H77Z
"""
# The stem ends in the same curve as the other strokes, with no separate wind mark.
breeze = """
M3 6H22V26H42V5H62V70Q62 81 51 81H12Q3 81 3 70Z M22 43V64H42V43Z
M73 9Q91 -2 91 12V33Q102 34 106 27Q111 47 91 50V77
C91 106 49 107 36 91C57 95 73 89 73 76Z
"""
wind_end = """
M6 5Q29 8 57 4V33H24V42C41 42 53 41 63 37L62 50Q37 56 6 54V24H39V17H6Z
M71 3Q90 -2 90 10V21Q104 22 108 14C111 26 104 33 90 34V53H71Z
M14 60H90V99H14Z M33 72V86H71V72Z
"""

titles = {
    'frog': (
        '넓적한 ‘황소’ 옆에서 ‘개구리’가 두 볼을 부풀리듯 점점 커져요.',
        T((50,4.8,80,27.6),
          W('황소','blackhansans','613621',0,3,210,104,gap=7,custom={0:D.ox}),
          W('와','jua','453323',219,47,57,58),
          W('개구리','jua','115530',293,14,277,90,gap=10,grow=1.45,
            adjust={0:(1,7,-4,.95,.82),1:(0,0,1,1,1),2:(4,-7,3,1.02,1.19)},custom={2:spring_ri}),rim=3.8),
        T((50,4.2,81,27.2),
          W('The','breeserif','613621',2,37,80,48),
          W('Ox','alfaslabone','613621',98,2,156,82),
          W('and the','breeserif','453323',277,43,170,41),
          W('Frog','fredoka','115530',472,6,240,101,weight=700,arch=7,track=.4),rim=4.5)
    ),
    'rabbit': (
        '앞으로 내달리는 ‘토끼’와 땅에 단단히 발을 디딘 ‘거북이’의 걸음이 달라요.',
        T((45.9,4.6,68.4,34),
          W('토끼',None,'a02429',30,6,219,107,gap=15,grow=.6,shear=18,rise=7,
            custom={0:D.racing_to,1:D.racing_kki},
            adjust={0:(0,1,-6),1:(1,-2,1)}),
          W('와','dohyeon','263e35',264,38,68,68,grow=1.7),
          W('거북이',None,'15482e',124,127,349,99,gap=9,grow=.4,custom={0:tortoise,1:D.back,2:D.steady}),rim=4),
        T((44.8,4.2,67,33),
          W('The','lilitaone','75322c',0,31,107,62,shear=9),
          W('Rabbit','shrikhand','a1242b',121,8,368,94,rise=8),
          W('and the','lilitaone','203d37',36,145,195,52),
          W('Turtle','rowdies:Bold','14442c',247,116,343,83),rim=3.8)
    ),
    'sun_wind': (
        '둥글고 묵직한 ‘해’ 곁에서 ‘바람’의 가는 획이 오른쪽으로 휘어요.',
        T((50,4.7,65,25.7),
          W('해','bagelfatone','bc3c12',0,-4,119,118,adjust={0:(0,0,-4)}),
          W('와','jua','5f3527',127,47,62,62,grow=.8),
          W('바람',None,'184b6b',210,8,219,105,gap=13,shear=12,arch=8,wave=3,
            custom={0:breeze,1:wind_end}),rim=4.4),
        T((50,4.2,77,28.2),
          W('The','calistoga','7b3316',0,50,106,59),
          W('Sun','caprasimo','b33a15',128,0,223,117),
          W('and the','breeserif','224456',379,68,215,63),
          W('Wind','alegreya:Italic','134968',617,64,299,114,weight=880,wave=7,track=2.7),rim=4)
    ),
    'lion_mouse': (
        '갈기만큼 넓은 ‘사자’ 오른쪽에 생쥐가 작은 목소리로 이름을 보태요.',
        T((50,4.5,79,25.5),
          W('사자','hahmlet','752416',0,3,247,119,weight=900,gap=13,arch=6,grow=1.15),
          W('와','hahmlet','72351e',264,66,60,57,weight=800,grow=1),
          W('생쥐','jua','45374a',342,41,151,78,gap=7,grow=.8,rise=8,
            adjust={1:(2,0,4)})),
        T((49.6,3.1,83,26.2),
          W('The','literata','74311c',0,57,124,64,weight=780),
          W('Lion','fraunces','772515',151,0,327,126,weight=900,axes={'opsz':90,'SOFT':15}),
          W('and the','literata','633622',499,67,207,63,weight=800),
          W('Mouse','fredoka','45374a',726,59,235,79,weight=640,rise=6))
    ),
    'fox_crane': (
        '‘여우’는 접시처럼 납작하게, ‘두루미’는 목이 긴 병처럼 길게 뽑았어요.',
        T((50.6,3.9,75,24.3),
          W('여우','dohyeon','8e3214',0,28,206,78,gap=10,grow=1.3,slant=6),
          W('와','sunflower:Bold','3c381c',216,51,51,55,grow=1.8),
          W('두루미','notoserifkr','143a38',281,0,230,108,gap=8,weight=900,
            adjust={0:(0,7,0,1,.9),1:(0,3,0,1,.97),2:(1,-1,-1,1,1.07)}),rim=3.7),
        T((50,4.2,80,25),
          W('The','calistoga','703c26',0,54,105,49),
          W('Fox','caprasimo','8e3214',124,29,169,72),
          W('and the','breeserif','353b22',313,58,160,43),
          W('Crane','playfairdisplay','193733',493,1,253,99,weight=900,track=.7),rim=4.5)
    ),
    'ant_grasshopper': (
        '‘개미’는 반듯하게 발을 맞추고 ‘베짱이’는 한 음씩 튀어 올라요.',
        T((50,5,74.5,24.8),
          W('개미','dohyeon','632521',0,25,172,82,gap=9,grow=1.8),
          W('와','dohyeon','632521',187,51,60,56,grow=1),
          W('베짱이','jua','21452e',265,11,304,97,gap=14,grow=.5,custom={1:D.pitch},
            adjust={0:(0,1,-4),1:(0,-9,4,1,1.12),2:(3,-3,8,.95,.94)}),rim=1.8),
        T((50.5,3.5,77,28.2),
          W('The','breeserif','632521',0,18,114,58),
          W('Ant','rowdies:Bold','632521',133,0,177,79,track=1.6),
          W('and','breeserif','4f301d',333,19,116,55),
          W('the','breeserif','4f301d',82,113,105,56),
          W('Grasshopper','chicle','1d4628',203,95,511,99,track=.6,wave=6,rise=11),rim=2.2)
    )
}
