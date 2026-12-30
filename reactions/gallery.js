'use strict';
const byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const picked = query.get('lang');
const pref = (navigator.languages || [navigator.language]).map(s => s.slice(0,2)).find(s => ['ko','ja'].includes(s));
const lang = ['ko','en','ja'].includes(picked) ? picked : /bot|crawl|spider|Yeti|Daum/i.test(navigator.userAgent) ? 'ko' : pref || 'en';
const col = ['ko','en','ja'].indexOf(lang);
const msg = (ko,en,ja) => [ko,en,ja][col];
const groups = {
  all: ['전체','All','すべて'],
  daily: ['일상','Daily life','日常'],
  reply: ['대답','Replies','返事'],
  hello: ['인사','Greetings','あいさつ'],
  feel: ['속마음','Feelings','本音'],
  fun: ['장난','Jokes','おふざけ'],
  love: ['애정·위로','Love & comfort','愛情・癒やし'],
  cheer: ['축하·응원','Cheers','お祝い・応援'],
  watch: ['구경·눈치','Watching','様子見']
};
const cast = {
  SpringFrog:'봄개구리 개구리 frog springfrog 春カエル カエル',
  BabyFrog:'아기개구리 개구리 쪽쪽이 baby frog 赤ちゃんカエル',
  Saechimi:'새침이 고양이 냥이 cat kitty sassy ツンツン 猫 ネコ',
  Jindo:'진도 진돗개 강아지 댕댕이 멍멍이 dog puppy jindo 犬 子犬 珍島犬',
  Shiba:'시바견 강아지 댕댕이 멍멍이 dog puppy shiba 犬 子犬 柴犬',
  Corgi:'웰시코기 강아지 댕댕이 멍멍이 dog puppy corgi 犬 子犬 コーギー',
  FallSquarrel:'가을다람쥐 도토리 squirrel リス りす',
  PolarBear:'북극곰 백곰 흰곰 polar bear シロクマ 白熊',
  Bear:'갈색곰 곰돌이 brown bear クマ くま',
  Penguin:'펭귄 penguin ペンギン',
  SummerPanda:'여름판다 팬더 판다 panda パンダ',
  WhiteBunny:'흰토끼 하얀토끼 white rabbit bunny 白うさぎ ウサギ',
  PeachBunny:'복숭아토끼 분홍토끼 peach rabbit bunny ピンクのうさぎ ウサギ'
};
const search = byId('search'), fresh = byId('fresh'), stickers = byId('stickers');
const bundles = byId('bundles');
const idOf = card => card[0].split('-')[0];
const isNew = card => Number(idOf(card)) >= 26;
const isSticker = card => card[5] === true;
const countLabel = n => msg(n+'개',String(n),n+'点');
const groupLabel = key => groups[key][col];
const fold = s => s.replace(/([ㅋㅎㅜㅠ])\1+/g,'$1$1').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'');
const index = new Map(cards.map(card => {
  const words = [...groups[card[1]], ...card[2], ...card[3], ...card[4], card[0].split('-').slice(1).join(' '),
    ...(isSticker(card) ? ['투명 스티커 투명짤 transparent sticker 背景透過 スタンプ'] : []),
    ...card[6].split(' ').map(key => cast[key]),card[7]];
  return [card, words.map(fold).join('|')];
}));
const groupKeys = Object.keys(groups);
let group = groupKeys.includes(query.get('mood')) ? query.get('mood') : 'all';
let newOnly = query.get('new') === '1';
let transparent = location.hash === '#stickers' || query.get('transparent') === '1';
search.value = (query.get('q') || '').slice(0,80);
const grid = byId('grid'), viewer = byId('viewer'), motion = byId('motion');
const icon = document.querySelector('.bundle svg');
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
let selected = [], current = 0;
const filters = new Map();
const videos = new Set();
const number = n => String(n).padStart(2,'0');
const file = (card, type) => 'files/' + card[0] + '.' + type;
const caption = card => card[col+2];
const say = (id, text) => { byId(id).textContent = text; };
document.documentElement.lang = lang;
const title = msg('봄개구리 짤방 모음','SpringFrog reactions','春カエルのリアクション集');
document.title = title;
say('title',title);
say('brand',msg('봄개구리','SpringFrog','春カエル'));
say('intro',msg('짤방 '+cards.length+'개 중 지금 기분에 맞는 짤을 골라 보세요.','Find the right reaction among '+cards.length+' GIFs.','全'+cards.length+'点から今の気分にぴったりの一枚を探そう。'));
say('pack',msg('상황별 GIF 받기','GIF packs','GIFまとめて保存'));
say('bundle-title',msg('상황별 GIF 받기','GIF packs','GIFまとめて保存'));
say('bundle-help',msg('전체 '+cards.length+'개를 상황별로 나눴어요. 필요한 묶음만 골라 받으세요.','All '+cards.length+' GIFs, grouped by mood. Download any pack you like.','全'+cards.length+'点をシーンごとに分けました。好きなセットを選んでください。'));
say('original',msg('기존 25개 모음','Original 25 GIFs','最初の25点')+' · ZIP');
say('clear',msg('초기화','Reset','リセット'));
say('empty',msg('맞는 짤을 찾지 못했어요. 검색어를 줄이거나 필터를 초기화해 보세요.','No matches. Try a shorter search or reset the filters.','見つかりませんでした。検索語を短くするか、条件をリセットしてください。'));
search.placeholder = msg('상황, 캐릭터, 번호 검색  ·  예: 생일, 펭귄, 48','Search by mood, character or number','シーン・キャラ・番号で検索');
search.setAttribute('aria-label', msg('상황, 캐릭터, 번호 검색','Search reactions','リアクションを検索'));
byId('done').ariaLabel = msg('닫기','Close','閉じる');
say('credit',msg('투명 짤은 봄개구리 게임 캐릭터와 Google Flow로 만들었어요. 나머지는 봄개구리 AI 단편과 예고편에서 골랐어요.','Transparent stickers were made with SpringFrog game characters and Google Flow. Other clips are from our AI shorts and trailers.','背景透過スタンプはゲームのキャラクターとGoogle Flowで制作しました。ほかは春カエルのAIショートと予告編から選びました。'));
const homeParams = new URLSearchParams(query);
for (const key of ['mood','new','q','transparent']) homeParams.delete(key);
homeParams.set('lang',lang);
byId('home').href = '../index.html?' + homeParams + '#friends';
byId('filters').ariaLabel = msg('상황별 보기','Filter by mood','気分を選ぶ');
byId('close').ariaLabel = msg('닫기','Close','閉じる');
byId('prev').ariaLabel = msg('이전 짤','Previous','前へ');
byId('next').ariaLabel = msg('다음 짤','Next','次へ');

function create(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function download(card,type,compact) {
  const label = type.toUpperCase();
  const link = create('a',compact ? 'save' : '');
  link.href = file(card,type);
  link.download = card[0] + '.' + type;
  link.ariaLabel = caption(card)[0] + ' · ' + label + msg(' 받기',' download',' を保存');
  if (compact) link.append(icon.cloneNode(true));
  link.append(label + (compact ? '' : msg(' 받기','',' 保存')));
  return link;
}
function clip(card) {
  const video = create('video');
  if (isSticker(card)) video.classList.add('sticker');
  video.loop = video.playsInline = video.muted = video.defaultMuted = true;
  video.preload = 'none';
  video.dataset.poster = file(card,'jpg');
  video.dataset.path = file(card,'mp4');
  video.setAttribute('aria-hidden','true');
  video.addEventListener('error',() => {
    if (video.isConnected && (playing || viewer.contains(video))) video.poster = file(card,'gif');
  });
  return video;
}
function start(video) {
  if (!video.src) video.src = video.dataset.path;
  video.play().catch(() => {});
}
function sync() {
  const run = playing && !document.hidden && !viewer.open && !bundles.open;
  for (const video of videos) {
    if (run && video.dataset.inView) start(video);
    else {
      video.pause();
      if (video.poster.endsWith('.gif')) video.poster = video.dataset.path.replace('.mp4','.jpg');
    }
  }
}
const observer = new IntersectionObserver(entries => {
  for (const item of entries) {
    if (!videos.has(item.target)) continue;
    if (item.isIntersecting) {
      item.target.dataset.inView = 'yes';
      if (!item.target.poster) item.target.poster = item.target.dataset.poster;
    }
    else delete item.target.dataset.inView;
  }
  sync();
});
function updateAddress(card) {
  const url = new URL(location.href);
  const params = url.searchParams;
  for (const key of ['mood','new','q','transparent']) params.delete(key);
  if (group !== 'all') params.set('mood',group);
  if (newOnly) params.set('new','1');
  if (search.value.trim()) params.set('q',search.value.trim());
  if (transparent && card) params.set('transparent','1');
  url.hash = card ? idOf(card) : transparent ? 'stickers' : '';
  if (location.protocol !== 'file:' && url.href !== location.href) {
    history.replaceState(null,'',url);
  }
  for (const a of document.querySelectorAll('nav a')) {
    params.set('lang',a.lang);
    a.href = '?' + params + url.hash;
    if (a.lang === lang) a.setAttribute('aria-current','page');
  }
}
function matches(card,words) {
  const data = index.get(card);
  return words.every(word => /^\d+번?$/.test(word)
    ? parseInt(word,10) === Number(idOf(card))
    : data.includes(word));
}
function show() {
  const words = search.value.trim().replace(/(\d)\s+번/g,'$1번').split(/\s+/).map(fold).filter(Boolean);
  const found = cards.filter(card => matches(card,words));
  const available = found.filter(card => (!transparent || isSticker(card)) && (!newOnly || isNew(card)));
  const inGroup = card => group === 'all' || card[1] === group;
  selected = available.filter(inGroup);
  // 새 묶음을 먼저 보여 주되 각 묶음 안에서는 원래 번호 순서를 지킨다.
  selected.sort((a,b) => Number(isNew(b))-Number(isNew(a)));
  for (const [key,button] of filters) {
    const n = key === 'all' ? available.length : available.filter(c => c[1] === key).length;
    button.setAttribute('aria-pressed',String(key === group));
    button.querySelector('small').textContent = n;
  }
  fresh.setAttribute('aria-pressed',String(newOnly));
  stickers.setAttribute('aria-pressed',String(transparent));
  const candidates = found.filter(inGroup);
  const newCount = candidates.filter(isNew).length;
  const stickerCount = candidates.filter(c => (!newOnly || isNew(c)) && isSticker(c)).length;
  say('fresh',msg('새 짤','New','新着')+' '+newCount);
  say('stickers',msg('투명 짤','Stickers','背景透過')+' '+stickerCount);
  say('total',msg('검색 결과 '+selected.length+'개',selected.length+' reaction'+(selected.length===1?'':'s'),'検索結果 '+selected.length+'点'));
  byId('empty').hidden = selected.length > 0;
  byId('clear').hidden = !search.value && !newOnly && !transparent && group === 'all';
  observer.disconnect();
  for (const video of videos) {
    video.pause();
    if (video.hasAttribute('src')) { video.removeAttribute('src'); video.load(); }
  }
  videos.clear();
  grid.replaceChildren();
  selected.forEach((card,i) => {
    const [name,when] = caption(card);
    const article = create('article','card');
    const preview = create('button','preview');
    preview.ariaLabel = name + ' · ' + when;
    preview.setAttribute('aria-haspopup','dialog');
    const video = clip(card);
    preview.append(video);
    videos.add(video);
    const bar = create('div','bar'), label = create('button','label');
    label.append(create('small','',idOf(card)),name);
    preview.onclick = label.onclick = () => openCard(i);
    bar.append(label,download(card,'gif',true));
    article.append(preview,bar);
    grid.append(article);
    observer.observe(video);
  });
}
function openCard(index) {
  current = (index + selected.length) % selected.length;
  const card = selected[current], [name] = caption(card);
  say('position','#'+idOf(card)+'  ·  '+groupLabel(card[1])+'  ·  '+number(current+1)+' / '+number(selected.length));
  updateAddress(card);
  say('name',name);
  say('example',caption(card).slice(1).join(' · '));
  const video = clip(card);
  video.poster = video.dataset.poster;
  video.controls = true;
  video.removeAttribute('aria-hidden');
  video.ariaLabel = name;
  byId('theater').replaceChildren(video);
  const types = isSticker(card) ? ['gif','webp','jpg','mp4'] : ['gif','jpg','mp4'];
  byId('formats').replaceChildren(...types.map(type => download(card,type,false)));
  say('opacity',isSticker(card) ? msg('GIF와 WebP는 배경이 투명해요.','GIF and WebP have a transparent background.','GIFとWebPは背景が透明です。') : '');
  if (!viewer.open) viewer.showModal();
  sync();
  start(video);
}
function motionLabel() {
  const path = playing ? 'M8 5v14m8-14v14' : 'M6 4v16l13-8z';
  motion.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  motion.append(playing ? msg('모두 멈춤','Pause all','すべて停止') : msg('모두 재생','Play all','すべて再生'));
}
for (const key of groupKeys) {
  const button = create('button','',groupLabel(key));
  button.type = 'button';
  button.append(create('small'));
  button.onclick = () => { group = key; refresh(); };
  filters.set(key,button);
  byId('filters').append(button);
  if (key === 'all') continue;
  const link = create('a');
  link.href = 'packs/'+key+'.zip';
  link.download = 'springfrog-'+key+'.zip';
  const n = cards.filter(card => card[1] === key).length;
  link.append(create('strong','',groupLabel(key)),create('span','',countLabel(n)+' · ZIP'),icon.cloneNode(true));
  byId('packs').append(link);
}
function refresh() {
  cancelAnimationFrame(scheduled);
  show();
  updateAddress();
}
let scheduled = 0;
search.oninput = () => {
  cancelAnimationFrame(scheduled);
  scheduled = requestAnimationFrame(refresh);
};
fresh.onclick = () => { newOnly = !newOnly; refresh(); };
stickers.onclick = () => { transparent = !transparent; refresh(); };
byId('clear').onclick = () => {
  group = 'all'; newOnly = transparent = false;
  search.value = '';
  refresh();
  search.focus({preventScroll:true});
};
document.querySelector('.bundle').onclick = () => { bundles.showModal(); sync(); };
bundles.onclose = sync;
motion.onclick = () => { playing = !playing; motionLabel(); sync(); };
byId('prev').onclick = () => openCard(current-1);
byId('next').onclick = () => openCard(current+1);
byId('close').onclick = () => viewer.close();
viewer.onclose = () => { byId('theater').replaceChildren(); updateAddress(); sync(); };
viewer.onclick = e => {
  const r = viewer.getBoundingClientRect();
  if (e.target === viewer && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) viewer.close();
};
viewer.onkeydown = e => {
  if (e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowLeft') openCard(current-1);
  if (e.key === 'ArrowRight') openCard(current+1);
};
document.addEventListener('visibilitychange',sync);
motionLabel();
show();
const entry = selected.findIndex(card => '#'+idOf(card) === location.hash);
if (entry >= 0) openCard(entry);
else updateAddress();
