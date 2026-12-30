// 파일 이름, 상황 번호, 한국어·영어·일본어의 짤 이름과 쓸 만한 순간
const cards = [
  ['01-snack',1,['팝콘 대신 도토리','친구들 티격태격이 제일 재밌을 때'],['Pass the acorns','When your friends start playfully bickering'],['おやつの時間','友だちの掛け合いが面白すぎるとき']],
  ['02-splash',2,['신난다, 비 온다!','기다리던 소식이 드디어 왔을 때'],['Rain dance!','When the news you hoped for finally arrives'],['雨だ、やった！','待ちに待った知らせが届いたとき']],
  ['03-really',1,['그 얘기 계속해 봐','뻔한 변명을 끝까지 들어줄 때'],['Go on…','When you can see right through that excuse'],['それで？','見え見えの言い訳を最後まで聞くとき']],
  ['04-done',4,['오늘 운동 끝','윗몸 일으키기 한 번으로 충분한 날'],['That’s my workout','When one sit-up feels like enough'],['今日の運動は終了','腹筋一回でもう十分な日']],
  ['05-zero',4,['엄격한 심사','친구가 아재 개그에 점수를 매겨 달랄 때'],['The verdict','When a friend asks you to rate a terrible pun'],['厳しめの採点','友だちにダジャレの採点を頼まれたとき']],
  ['06-oops',3,['아니, 잠깐만','한 모금 마시려다 제대로 물 먹었을 때'],['Wait, what?!','When all you wanted was a sip'],['ちょっと待って','ひと口飲むだけのはずだったのに']],
  ['07-what',1,['그게 무슨 소리야?','나만 농담을 이해 못 했을 때'],['Come again?','When everyone gets the joke except you'],['どういうこと？','自分だけ冗談がわからなかったとき']],
  ['08-monday',3,['월요일이 왔다','주말이 눈 깜짝할 새 끝났을 때'],['Monday hit me','When the weekend disappears in a blink'],['月曜が来た','まばたきの間に週末が終わったとき']],
  ['09-biscuit',2,['쿠키는 내 거!','간식 하나를 두고 둘 다 눈이 반짝일 때'],['That one’s mine!','When you both spot the last cookie'],['そのクッキーは私の！','最後の一枚をふたりで狙うとき']],
  ['10-shield',3,['일단 우산부터','물벼락이 눈앞에 보일 때'],['Shields up!','When you can see the splash coming'],['まずは傘！','水しぶきが飛んできそうなとき']],
  ['11-dash',2,['지금 간다!','친구가 먼저 도착했다고 할 때'],['On my way!','When your friend is already there'],['今行く！','友だちから「もう着いたよ」と連絡が来たとき']],
  ['12-enough',4,['이건 또 뭐야!','퇴근 직전에 할 일이 하나 더 생겼을 때'],['Oh, come on!','When one last task lands just before you leave'],['今度は何！','帰る直前に仕事がまた増えたとき']],
  ['13-who',1,['아무도 못 봤지?','몰래 먹다 딱 들켰을 때'],['Nobody saw that…','When you get caught sneaking a snack'],['見てないよね？','つまみ食いがバレたとき']],
  ['14-bye',4,['전 이만','내가 한 농담에 아무도 안 웃을 때'],['I’ll see myself out','When nobody laughs at your joke'],['それでは失礼','冗談が見事にスベったとき']],
  ['15-lift',3,['저 좀 내려 주세요','생각보다 일이 커져 버렸을 때'],['How do I get down?','When things escalate way too fast'],['降ろして〜','思ったより大ごとになったとき']],
  ['16-yes',2,['날아갈 것 같아','마침내 어려운 한 판을 깼을 때'],['I’m flying!','When you finally beat that one level'],['飛べそう！','難しいステージをついにクリアしたとき']],
  ['17-together',5,['나도 보여 줘','친구 옆에 꼭 붙어서 같이 보고 싶을 때'],['Let me see too','When you want a peek over your friend’s shoulder'],['私にも見せて','友だちにくっついて一緒に眺めたいとき']],
  ['18-treat',5,['내 최애 간식','딱 하나 남은 최애 빵을 사 왔을 때'],['My favorite!','When you get the last one at the bakery'],['大好物！','パン屋さんで最後の一個が買えたとき']],
  ['19-secret',5,['우리만 아는 비밀','깜짝 선물을 슬쩍 보여 줄 때'],['Just between us','When you get a sneak peek at a surprise'],['ここだけの秘密','サプライズをこっそり見せるとき']],
  ['20-got-you',5,['내가 잡아 줄게','친구가 마지막 순간에 구해 줬을 때'],['I’ve got you','When a friend saves you at the last second'],['つかまって！','ギリギリのところで友だちが助けてくれたとき']]
];
