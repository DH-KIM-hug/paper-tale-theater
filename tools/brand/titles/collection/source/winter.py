from lettering import title as T, word as W
import drawn as D

titles = {
    'nutcracker': (
        '나무 병정이 발을 맞춰 행진하듯 획의 두께와 글자 사이의 박자를 맞췄어요.',
        T((50,7.1,76,25.7),
          W('호두까기',None,'952432',0,0,442,119,gap=13,
            custom={0:D.soldier_ho,1:D.soldier_du,2:D.soldier_kka,3:D.soldier_gi}),
          W('인형',None,'193451',478,0,219,119,gap=13,custom={0:D.soldier_in,1:D.brick})),
        T((50,8.2,79,23),
          W('The','bungee','1d3452',0,37,180,63,track=1.2),
          W('Nutcracker','bungee','952432',210,0,778,100,track=1.8))
    ),
    'night_before': (
        '성탄을 기다리는 밤이에요. 두 줄을 썰매가 지나갈 지붕 위에 엇갈려 놓았어요.',
        T((49.4,4.1,74.2,31),
          W('크리스마스','notoserifkr','fff5da',0,0,525,92,weight=850,gap=10,arch=5),
          W('전날','notoserifkr','ffcd7e',335,115,235,109,weight=850,gap=7,rise=5),
          W('밤','notoserifkr','ffcd7e',597,108,106,111,weight=870)),
        T((50,4.5,70,31),
          W('The Night Before','literata','fff4d7',0,0,638,88,weight=760,axes={'opsz':44},track=.5),
          W('Christmas','alegreya:Italic','ffd284',292,105,530,115,weight=840,arch=6,track=1.65))
    ),
    'gingerbread': (
        '첫 글자부터 ‘맨’의 받침까지, 다리를 번갈아 내딛듯 한 칸씩 폴짝 뛰어요.',
        T((50.6,8.3,75,27.3),
          W('진저브레드맨','jua','7f3218',0,13,626,102,gap=14,shear=9,
            adjust={0:(0,9,-7),1:(0,0,5),2:(1,5,-4),3:(0,-6,4),4:(0,4,-4),5:(2,-9,6,1.04,1.11)},
            grow=1,custom={5:D.cookie_man},rise=8),rim=4.9),
        T((49.8,9,78,26.5),
          W('The','lilitaone','66361f',0,46,112,54,slant=9),
          W('Gingerbread','chicle','813317',132,3,555,124,track=1.6,slant=9,wave=7,rise=9),
          W('Man','chicle','813317',709,-4,196,104,track=1.9,slant=8,rise=6),rim=5.1)
    ),
    'elves_shoemaker': (
        '튼튼한 ‘구두장이’ 뒤에 작은 ‘요정’이 구둣발을 들고 살금살금 따라와요.',
        T((58.7,6.7,69,21.5),
          W('구두장이','hahmlet','ffe5ae',0,18,431,100,gap=10,weight=860),
          W('와','hahmlet','ffe5ae',443,62,62,56,weight=810),
          W('요정','jua','acf1d4',535,7,177,83,gap=12,custom={0:D.little_yo},
            adjust={0:(0,0,-9),1:(0,-7,5)})),
        T((59,4.7,68,26),
          W('The','literata','ffe6bb',0,30,108,55,weight=740),
          W('Elves','almendra:Bold','b4f6d3',128,0,224,81,rise=6),
          W('and','literata','ffe6bb',377,27,103,56,weight=750),
          W('the','literata','ffe6bb',502,26,100,57,weight=750),
          W('Shoemaker','literata','ffe6bb',68,107,592,98,weight=860,axes={'opsz':52}))
    ),
    'xmas_tree': (
        '작게 시작한 말이 ‘선물 준대!’에서 와락 커져요. 맨 끝 느낌표도 아이처럼 들떴어요.',
        T((50,4.4,74,34),
          W('산타','jua','ff8a68',10,5,190,89,gap=8,grow=1.6,arch=5),
          W('할아버지가','jua','fff2d9',225,14,434,79,gap=7,grow=.8),
          W('선물',None,'ffce66',38,128,257,130,gap=15,custom={0:D.gift_seon,1:D.gift_mul},rise=7,
            adjust={0:(0,-1,-3),1:(0,-1,0)}),
          W('준대',None,'fff3d8',328,116,255,131,gap=13,custom={0:D.gift_jun,1:D.gift_dae},rise=1),
          W('!',None,'ff8964',602,102,44,141,custom={0:D.surprise},adjust={0:(5,0,9)})),
        T((50,4,73,34.2),
          W('Santa','fredoka','ff8a68',0,8,274,93,weight=680,arch=6),
          W('Brings','fredoka','fff3d7',305,5,300,119,weight=620),
          W('Presents','fredoka','ffcf67',14,142,569,127,weight=700,track=.6,arch=6,rise=10),
          W('!',None,'ff8964',604,110,48,146,custom={0:D.surprise},adjust={0:(0,0,10)}))
    )
}
