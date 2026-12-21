from lettering import title as T, word as W
import drawn as D

titles = {
    'turnip': (
        '작은 ‘커’에서 출발해 한 자씩 자라다 맨 끝 ‘무’에서 가장 넓어져요.',
        T((52.2,4.3,76,24.8),
          W('커다란','jua','16432e',0,25,264,85,gap=12,grow=1.7,
            adjust={0:(5,11,-9,.8,.76),1:(-1,5,-5,.98,.92),2:(2,0,0,1.12,1.06)}),
          W('순무','jua','693354',299,11,245,112,gap=12,grow=1.7,custom={1:D.radish},
            adjust={0:(2,-3,-4,.99,.97),1:(6,-10,4,1.07,1.15)}),rim=3),
        T((51.2,4.9,77,24.1),
          W('The','lilitaone','174931',0,49,118,51),
          W('Giant','lilitaone','174931',133,24,269,79,slant=4,arch=5),
          W('Turnip','caprasimo','693051',420,-1,381,132,rise=3,arch=6),rim=3.5)
    ),
    'kkultteok': (
        '‘구름’은 공기를 머금은 듯 둥글게 부풀고 ‘공장’은 모서리가 반듯해요.',
        T((45.6,5.2,66.5,30.3),
          W('구름',None,'fff9ea',0,1,245,117,gap=15,custom={0:D.cloud_gu,1:D.cloud_reum},
            adjust={0:(2,1,-5),1:(0,-1,3)}),
          W('공장',None,'fff9ea',268,19,211,103,gap=10,custom={0:D.factory_gong,1:D.factory_jang}),
          rim=5.8,edge='1e4f74'),
        T((45.8,5.1,67,29.4),
          W('The','fredoka','fff9ea',0,45,111,56,weight=640),
          W('Cloud','fredoka','fff9ea',130,0,308,103,weight=700,arch=8,axes={'wdth':111}),
          W('Factory','bungee','fff9ea',462,28,347,80,track=1.5),rim=5,edge='1e4f74')
    ),
    'hansel': (
        '가운데 ‘과’를 사이에 두고 두 이름의 끝이 과자집 지붕처럼 솟았다 내려와요.',
        T((49.3,5.1,70.7,22.2),
          W('헨젤','sunflower:Bold','74351c',0,8,214,107,gap=10,grow=.45,rise=10,custom={1:D.sweet_jel},
            adjust={0:(0,0,-4),1:(1,1,1)}),
          W('과','sunflower:Bold','74351c',227,36,66,68,grow=1.1,adjust={0:(0,2,-4)}),
          W('그레텔','sunflower:Bold','8b2439',313,1,325,108,gap=11,grow=.55,rise=-9,custom={2:D.sweet_tel},
            adjust={0:(0,2,-2),1:(0,-5,2),2:(1,0,4)})),
        T((49.8,6,72,21.6),
          W('Hansel','calistoga','753421',0,14,300,89,arch=8,rise=9),
          W('and','breeserif','73321b',316,40,111,52),
          W('Gretel','calistoga','8b243a',444,1,291,92,arch=5,rise=-11))
    ),
    'red_hood': (
        '‘빨간’에서 모자의 꼭대기까지 올라갔다가 ‘자’에서 망토 자락처럼 넓어져요.',
        T((48.5,5,59,27.5),
          W('빨간','hahmlet','ac161e',0,8,220,105,gap=8,grow=.5,weight=900,arch=6,rise=5,
            adjust={0:(0,0,-4)}),
          W('모자',None,'303a24',252,2,222,108,gap=14,custom={0:D.hood_mo,1:D.hood_ja},rise=-6),rim=4.2),
        T((49.8,4.3,62.1,28.1),
          W('Little','fraunces','273b32',0,8,186,65,weight=800,axes={'opsz':65}),
          W('Red','fraunces','a4161f',205,-3,180,85,weight=910,axes={'opsz':93},arch=8),
          W('Riding','fraunces','263921',56,102,295,102,weight=830,axes={'opsz':85},rise=5),
          W('Hood','fraunces','263921',369,91,237,82,weight=900,axes={'opsz':78},rise=7),rim=4.7)
    ),
    'unicorn': (
        '‘유’의 길게 빠진 두 획에서 시작해, 갈기처럼 흘러가는 이름 끝에 ‘찾아서’를 놓았어요.',
        T((59,4.2,75,19.5),
          W('유니콘','notoserifkr','ffd5e8',0,14,324,109,gap=8,grow=1,weight=820,rise=10,
            custom={0:D.unicorn_yu},adjust={0:(0,-2,-4),1:(0,-3,0)}),
          W('을','notoserifkr','fff2cc',333,38,68,73,weight=870),
          W('찾아서','notoserifkr','fff2cc',434,17,278,90,gap=7,weight=840,rise=13,wave=3)),
        T((59,4.7,74,18.8),
          W('Finding','alegreya:Italic','fff4d8',0,25,262,89,weight=820,rise=7),
          W('the','alegreya:Italic','fff4d8',281,39,95,56,weight=760),
          W('Unicorn','elsie:Black','ffd5e8',396,4,391,103,rise=6,wave=5))
    ),
    'witch_candy': (
        '위쪽은 사탕처럼 동그랗고 아래쪽은 마녀의 모자 끝처럼 휘고 뾰족해요.',
        T((35.4,4.2,61.1,34.7),
          W('사탕','jua','fff0bc',0,9,213,93,gap=8,grow=1,arch=7),
          W('마녀의','jua','fff0bc',247,0,329,95,gap=10,grow=1.4,adjust={2:(-4,11,5,.82,.79)}),
          W('핼러윈','hahmlet','ffb867',6,138,331,110,gap=17,rise=20,weight=900,
            custom={1:D.witch_reo},adjust={0:(-1,1,-7),1:(0,-8,3),2:(0,0,-4)})),
        T((36.3,4.8,64,36.3),
          W('The','fredoka','fff0bc',0,19,110,52,weight=610),
          W('Candy','fredoka','fff0bc',128,3,245,92,weight=680),
          W("Witch's",'fredoka','fff0bc',394,0,300,72,weight=670,rise=-6),
          W('Halloween','spicyrice','ffb867',0,138,407,122,rise=31,wave=4,track=2.1))
    )
}
