---
layout: single
title: "80컬럼 도트 프린터로 뽑았던 모나리자의 추억"
date: 2027-1-2 16:37:00 +0900
categories:
  - ittalk
tags: ["모나리자","ASCII","Art","EPSON", "Dot", "Matrix"]
---

1980년대, 초글링 시절 **컴퓨터 학원**을 열심히 다니던 때가 있었다.\
학원에는 **136컬럼 24핀** 도트 매트릭스 프린터가 거대한 위용을 뽐내고 있었다.\
집에서 사용하던 프린터가 **80컬럼 9핀**[^1] 프린터였으니 그야말로 스펙이 다른 물건이었다.

학원 선생님은 **미술**을 전공하다가 컴퓨터로 전공을 바꾼 분이셨다.\
하루는 학원에서 선생님이 프린터로 인쇄한 멋진 그림 하나를 보여주셨다.

![](/images/2027/01-02/Mona_Lisa_ASCII_B_okl_s36_Q.webp)
*이건 색상까지 부여한 21세기 최신 기술의 결과물고, 그 땐 당연히도 흑백*

미술 전공자 답게 이 그림에 대해 설명을 해주셨으나, 그 때의 난 이 그림이 어떤 작품인지 몰랐다.\
아마도 나에겐 최초로 다빈치의 ==《모나리자》==를 제대로 접한 날이었던 것 같다.\
학교에서 배웠을 수도 있지만, 인터넷도 없던 그 시절에 뭘 더 알아볼 일도 없었고.

![](/images/2027/01-02/Mona_Lisa_B_okl_s36.webp)

내가 관심을 가진 건 그림 자체가 아니라[^2] 그걸 인쇄한 프로그램.\
일단 이 프로그램을 ==카세트 테이프==에 담아서 집에 가져갔다.

그리고는 이걸 어찌저찌 **80컬럼 프린터**에서 인쇄했다.\
아마도 **압축 인쇄(Condensed) 모드**[^3]로 인쇄했던 것 같다.

```vb
LPRINT CHR$(15);
```

Windows 11에서 그 때의 감성을 다시 느껴보고 싶어졌다.\
뒤져보니 [font_DotMatrix](https://github.com/Gissio/font_DotMatrix)라는 프로젝트에서 훌륭하게 당시의 폰트를 재현했다.

물론, `Courier New`나 `Fixedsys`도 있고, **`Fixedsys Excelsior`**같은 화끈한 폰트도 있다.\
하지만 그 **도트의 갬성**은 이런 걸로는 뭔가 2% 부족한 게 사실이다.

이 폰트로 생성한 결과를 확대하면 아래와 같은 **도트의 향기**를 진하게 느낄 수 있다.

![](/images/2027/01-02/Mona_Lisa_ASCII0_B_okl_s36.webp)

생성한 텍스트(ASCII Art)는 아래와 같다.

```text
a[nkuuuuyT{uttnk}t77zyututt[[[kttkknnnkkknkt[[[kkkuunnkkkuuttkk[k[[[[][[[[[[t[[[[ktk[kkknunnuutkt[FZ
F[uuYn7t7yyytk7u7Y7yy7n7ntJ[t[tkktuuyynunkkkkkkknyyyuuuuuyyyuuuunnutkkk[[knuuukkuknkknuuuuuuuuyuuyuu
Z[Y}T777z77}YYyuz{fuu7un[n[ttkkkkkuuyyYyyytuuunktuyyuuYyYyyy}cT}ccTyuyuYuyyyyyyuyytuy7zTYYY}YIYyun[V
[YTf?f????TczT?L?T7TTLTY7Ytuu7ynYyy}77}cyyYYzT7}}L{fIzYy777}cTTL{?LLLTc{77Ycz{I}7cY7TLjjL{f}}zfIyyu]
[YyzTj==j?;;?lxxxxjLLTL}{f77z{YYzfY{?L}T}IITL??l==xxx?LL?Tz{}LTL?xl??LLL{cL??LTcLT{?????LLTc{zc7yyu[
[}{zjjLjj;?=x)xj1xx=)=1=?LL??LTTL????LLj??jj??1l?lxxvxxx=?????j1xvx;1Lj?L?j?L?L???LL?;?T=??LLf{cf}u[
uLT???l?vxvi(v)1xxx)x1x111=l?j?L????j1=vx111x1xjLyjLjjj11l??;1x111x1=??Lz?LjLLLLjl{?1=jLl;x??cc{T7}y
yLLlvr|rvxv)vv)xvx1xxxx)vx)v=j?????11))vx1juqqggggS5Oggqq[yLj;xvxvxxx????LL;j?j??x;1lx1?xv)1=?{ILTcu
tT1jvviv11xi(r+v|xxxvv+rrri)))x)v=1ivi)jagNME%gGQ###Q#gggRSgqyxxx(ix1??jlj?1xl?v)x11)xv1v)i11j???LT7
tL1x+ri+|rr:::rr+rr||rrrr|xxviririrrrj]gEAA$PdRRSGQQQQ#BB#gN#gqLv(rr()x11l1xi)vrr(i)ii)vvxvvx=x;jLLy
[L|r//>::::::::::rrr:r::rr())rrrrr::jqSR$9F7?7F999RNQQQ##BB##Q#gyirrrrv?=vxx)+(+r(r::rir+xvxx;xj???7
[c;r>>>::>/::::+:rr::>:::rr+rr::\::jq$F}|/"""""+??79HRDQ######B##q|r:::r:r((rrrrr:r:rrirr)+vi1xj=?jf
7?xr:r::/:>~<//>:<>:/>:::<::::://:jqEF?"!_____!"":=7J6HSGQBBB#####q|::::rr::::::::rr:::::|rv)xv)L1=L
L)|<~:/|~~~""""~~~~\~\\<<~<::\~"~jq#P}|,_-____-^,~:?]KdAgMQM#BBBBB#[r<r+|::::>><::r::>\><::rr()x=)x=
Lvi:,:rv|~,""",,"","~<:>~~::>>",j]gQCL:",^,^,^^,~:x?y*F9HRM###BWW8WgLj;xxjjx)rvr+:::::::\>:::rv)ji)j
oyyj;jjyL:<~,,,::,,""~<>~~</"~"j]HgE[l:~,,,^"^,,~<rr??77JdOQQ#BBWWWBp[[uyuyL)ifijirr>:>::::r::rjj1xj
P[aahyuuny;;;;j;;;i,,~""",,","~u4EQE}|:,,"",^,,j;;;vxjyuaqSQBW8WBB8WEawoZF*yuuLLuL|::<::::><:(xzyLyu
gqw6PXt[kuyuuuyu[[]]yy;,~,~,"~jaqRQDayuuau,~:jqqoV*aqqqqdHG#BW88BBW#gqHCsa[]][kjay}|::>:>~,~:)jT?yVJ
g$CPPFaVZu]VaJ]aPKhZz]]r,",,:i]qAAGG9E*4gpt/jw9FY3NAAR9PF9AMQQB88BWB#p&BLUEnLIVEq[uL:<>>:\:+v1j?ut}]
D&6KF[aZ[]3]F**qUPPFu4[;jj[syj]HRg#E??xuuT?,j3FLvxLuY?rvyagQB#WWWB#BBpH&&edP6w6U4Ks{r\\:::rvxl?7]ku]
5&p66ashhasCw4qUw0qq0qp6aqKq$owqSgBE|:~""~>"j77|""^,"\vj]qg#88W88WB#WEAHedCsCC0qdqq[Lrrr+ix1vx?yt7[a
&ggpwqqqqw&pKw9ewq&HH$$$q&pHEgqgg5MgL/~~~<,,jYc|~,"~\vy]wAMBBWWWBWW##EHPPPFFPP9PP99FVc;;;j;yLyuuk[Xd
5gGE&&pH&q&UwPP0wbHA$HHHAAESSNgSSgQQ[;>~\v\,jnkL>>/+jyJPeOQBB#BB88WW#QSggqqqqwqaaa]uuyyyyuaaaqq[]aqg
GgNgEpe$HpH&&Hqq2wHd&&&HAARgGQNMNg#B&[;;>?xuggp[/:jjuJPeASM#BW8888WBB#QMS5RRE$$AAA$HqqwU9wpq&AggggSN
QMGSg&&&H&q$&H$$qq$$H$HHERRSSSQQQGQ#gFky;,,79PF[uu7YkFPUASQ#WB888BB##QGS5OEEAAEOREEEggAAHd9qHHEEgGgN
MGSSR&meHAA$ee&HqAAAHAggEOSSSSSMMOg##p[T????*99PF7L7ka6&EGQ#BBB8888W##QOOAAEEAERRREA$$e%www&AgS55SGQ
QGMDHEAAE$A&AAAEEEEOEREEAAAAAOESGg#QB#gaLv+Y*VF][kk]aq&AgG###BBB888WB#GEAEEEAEEEEEEEA$$qqgEEERA5DGGG
QMSGgDgAEHHAOEEEEEEA$HH&&&HH&H$EGQQQQ#W#gy:""<jn[aaqHAEOGQ####888888B#NA$EEAAH&$gREAAAARRAR$HA&EgMGM
QQSGG5MMEH$AREEODEORAAEHAHH999ASSSGGGQWWWgqyyyaaqgAEROgMQQ####BBBW88B#QGEA$$qpHHE$HA$HHAEEA$AERRGQGQ
QQG5ggGNgEAAAEEORRRR&9HH09PhhPHSGgQQQ#W8888WgggggggQQQMGGGQQQ###BW8WBBBQ5OSSEEEEOggOASOggNDgEEAggOS#
QQMNQ#GgggAe&&HHpqpm04PF*FFaK4dRMQQQQQ#8WW88B99RRMNGSgERRH$RM##BWWW#Q#BQ5OEEE$HqAERR5gSGGSOSOO5GGgSM
QMQNM#QQGRAAH9994PPPo34FoFhhoPq$MMGgQQBBBW88#[7F399HHHb9PP9H5MQ#WBW#QQBQSERH9P9H99H$&&HH99999UR5SRSS
QGSEEAR$H&H99wqqqqppq39CCP3PPqEA#NQQ###B#BWBBCzz7tFFFFF[]tF3HSGQ###GG#BBQggggggqq0PwadP3]aaoqp9HggNg
QD$H&pqd4w6qPs0qRH$95ggggggg#gN#8#BBBBBBB#GRFFY?jTf7777cf?7*45GGMGNDgBWW8BW#MSGQEgg#Qpsyu][dPCURG#B#
QSAHHHggqq9CwqA$&H&pRBGB#g#M#W##8Q###B#GRPF?(/+++=))+(|r)+=7]9RDSE55S#WWBW#QMGGRRR9999F7]]$%pCqgQB#M
QGSgggggHb0U&HR$P99ANBG5W8#gQBBBBQBQ#MP7??>""""~~<//~""\:rjjJqE5A%AEQ####B##Nggq]7777u]u39P9&qHS5MSQ
QSAgRRGE90eUqqCw]wpgQQDAM8#SMQB##Q#MRPT|>~","^!^,","","~<+xL]$HAAegg#B#Q#QQ#QMGSEauu7[FVFFP34PF9H5GQ
QDAR$9AAp39FPCF94dE$E5EAgM5OS#BB#M5AP7|"""^__!^^^,^,^^"~~<=j]q&qR&gQWB#QGRSGMQQMgqqao*a**qohFaad&RgQ
GDgS$dgEE[][7F[33PU$H$&eARg#WWBBGHPF[|~"^-____^^^"^!!,"\<:j749&HAHg##GRECq$AgMBBggEqPo*F7F[777777]9M
MSOgAgGSR$Aqq[yJao39HH&&g#WB#BB#&Fk??"^^^-____-_-^!^^^,"/:=j34qAAAR99PP33awqeAQ##BBgggggqooqqaauua]H
GAA$e9H&HHESRAqF[a3F39qgBWB##BBEFTr/""^!!^____..____--^,<:jy339HCwoo77[][aqqgg#BW8W88BQgQQgggAR99P9&
MOAHpqpA&&&$AACqw9%hk]gBWB##BBQEqL"^^__^,,,^_.....__--_^~:?7F]wPF[uqqgggggQ#BWW8888W88WQNQQQ#Ngq[7]2
MEEEAHHd4PF9PFFFF[[aqg#BB#QQ#MS$esu;,,__,~,^........-__^,jjuoCqqggNNMgQQ#BW8888888888888QNMNQQQS5ggg
QRAH94KFaawCPsawwqgQ###WBQQ#GSE&qqaw0ouyL;,_____-___^,,juoawqgGNQQQB88WB#W888888888888W8BgggRRGMGGQW
#G$&20s]90d6392d&gBQ###B#Q#QR&&qH&g&pqqCC9Poouuuy;;;;uawqqpAMGQ#BB#MM5gQQB#88888888888888WgggAgMMGSW
#Qg&qbPPFhFa[][[3M#Q##BW###G$EAAHgE&ggUdw%pwqwqwqqwCpPqgRgg#WW8WWBGD$g#NMBB888888888888888B##MQ##Gg#
B##SEAHp0wwwqqqqgQ#B##BW#BBDEgDggDggMEpp&pdqpqqHggp&pH5gQ#BBBBBQQGMEgQDNMGR55QMN#88B88888W8DSMMGM#B8
BB#QEA$$&&p$H&&HR#BBBWWWBBBSSQMQQESNGDqgpqq&ggggREgggQ#WWW8WB##QNQMgQNgRCqHASgSMN#B88W88WBBBEHREMW88
###D9H9999999HggM#WB8888WBBNMQQ#QgM#QEggggggSMDEgSgMQ#W88888BB#QBB#BEgS$&&AHREgQ#B888WW88888WWggW888
#QBLUEnLIVEF]adgM##B88WWB#B##Q##GQQBQQ#QQMQQQRggDggW8WW8888WWW##B8BMOSA&e&&A5gW8888888BBBW8W8DMSMW88
#GCKFaV][[**]]gQ##WBWWBWWBB#B#B#M#BWQ#QQ#BB#SGRgg#BBB88888W88WWBWBME5gEeHEggW888888888B#QB88WgREE5#8
Dpqqqwqaw]]aqgQ##BBB#BBBB88#BBWWQQBW#B##WWBQGgg#####W8888888888BBQgRgGggg#88W8888888888###W8WBggOggQ
QQGSOAAH$gAgN###BBQQGQ###888WW8WBQW8W8BW8BQ#QQ#####8888888888888#QGgQQ##W88W#88888888888W888888BBWBB
QMSOEA$$ERgQ##BWB#MGGGN###W#BWWW8#WWW8W8WQBQQQ###WW8888888888888BQQBBW88888WB88888888888888888WBWBW8
QGSRRAggg####Q###QGSSDDNQ###BWWWB#B#WW88BB#Q#QQB88WBBWWW88888888WQ#8888888B#B888888888888888BB##Q##W
#MNSOg##BB##QQNNGSSEEE5QN###BBWBB#BBB88WW#MNQWW8888WWWW888888888WW888888WBBB8888888888888888B###Q#W8
#GMg###BB#QQQggQMQQQMMNQQQQ#BWWBBW8888WBQMQ#8888888888888888888W88888888BB#BBBWW8888888W8888BBB#QQW8
#QQB###QQBW#B##BBB#Q##BWB###W88W8W888WB##WW88888888888888888888888888888WB###QQ#B88888888WBB#BBB#QB8
8WW8W#Q#BBG#R5AR55g5MRNB8B#BWW88WB8888WW8W888888888888888888888888888888BBWB###B888888888WWBBB88W##W
8WWBBB#BWEGR5pqgGR5EgggQBWWBWBBB##WWB888W888888888888888888888888888888BBWW88888888888888WW888888888
BB8WB##BBQgDR&$PFqg&PpPCPgQMR9999RGBBW888888888888888888WW88888888W88W88WWB###88888888888W8W888888@@
B88W##BB#gEEP6qqgRPqpPP]pP7?",,~<??7F9RQ888888888888888888888888888888888B#QBW88888888888W8WWW8888@@
W8WB##BWBQM&dqEOPqgRqEgGFZ:~,,"~~/::rx???79RW888888888888888888888888888WBB#B888888888888888888888@@
BWBWW#BBB#GggN&CgNDgEgEEa[xi:::::::::rr)((1739R888888888888888888888888888WBB8888888888888888888888@
######W#BB#QQQggQgRggSgRAsuyyyLL;ir::::rrrri)??f]9M888888888888888888888888WW888888888888888888888@@
B####B###B#QQQQQ#Qg#MG#gggpwqsa[u{?x)(rrir::v;|>/?*qgW88BRRR#WBM5CCC5RR5MM88888W888888888888888888@8
BBBBBB####BBB###8W#QQQ##MGGggAbFkuY{?=lLL?xxyaqy;:v7h[wCP*]3wq39Aqq29ERgggg#888888888888888888888@88
8WWW888WWWWWWWW8W8B#####QR9P[7]4aV[knuuy}uyLj?9RgqauJ2bC9HqqHqHpAggpC9RgSGSQ#W8888888888888888888888
WWBWW88WWWBWWWWWB#BWBBRF[ua[lv?]9wwoFV]u77*quL;?3R5ggq46qpHgg&A$&HESggggSGGGM#8888888888888888888888
88WWW8888WWWBBBWWBBWBGaw%pF}y;??u3H&0Psaay;?9qquu]9ASSggqgAOGggggqHGGGQGQ#Q#Q#8888888888888888888888
W88WWWBBBBBBBBBBBB#BBEPeP[ua[;jL7[3HAq94Hqay;79gps]39ON5MGNQMgN#QggN##QQQ#BBB88888888888888888888888
WW8WBBBBWWWB###B#B###EqCawUPuy?y]aw&AgggpH5gqawH5ggpo35MGG##QQBBB##BBBB##BW8888888888888888888888888
WWWWWWWBBBBBWBBB####Qg$BLUEnLIVEq$gggQQ#QgggGNgggRGNggqgBBWB#B8WWW8888888888888888888888888888888888
888WBBBBWWWWWBBB#B###QMG$$sFuqggNNGSSGS5SGNG55GMQ#Q#WWW888888888888888888888888888888888888888888888
WWWWBBB##BBBBBB##BB#####ggpwAg##MNMQQ##Q###QQQ##WWWWWW88WW888888888888888888888888888888888888888@@@
WWBBBB##BBWW8BB###B#BBBB##EHgG##QM######QQ###BBBB8WBWWW88W8888888888888888888888888888888888888888@@
8WWBBBBBBBBBWW#####BBB####QgM###B##B#######BBBWWW8W88W8888888888888WWW888888888888888888888888888@@@
8WWWBBBWBBBBBBBBBB##########BBW88WBW8W888888888888888888888888888888888888888888888888888W8888BW888@
8W8WWBBBBBBBWBBBBB#BB#B##BB#BWW88WBBBW88888888888888WWWW88888888888888888888888888888888888888WW888@
888WWWWWBBBBWBBBBB#B#BBBBW8888W88BWBB#B8888888WW8888888888888888888888888888888888888888888888888@@@
WWWWBBBWWBWBBBB#######BBBBWWW8WWBBBBB##WBWWWWWWW8888888888888W888888888888888888888888888888888888@@
WBBBBBBBBWWBBBB######BBBWWWWWBBBBBBBB###BBBBBWWWWBW88888WW8WWBW88WW8888888888888888888888888888888@@
```

보고 있노라면 양옆에 구멍이 뚫린 연속 용지에 지직거리며 도트 프린터가 그림을 그리던 그 때가 생각난다.\
가끔은 이렇게 폰트 하나만 바꿔서 꽤 즐거운 시간 여행을 할 수 있는 것 같다.

[^1]: 8개 핀은 SW로 손쉽게 제어가 가능했고, 9번째 핀은 밑줄(underline)용 핀임.
[^2]: 그만큼이나 무지한 시절이었음. 다른 작품도 아니고 《모나리자》였는데!
[^3]: 이 코드를 사용하면 1인치당 약 17자(17.16 CPI)로 글자 폭이 확 줄어듦.
