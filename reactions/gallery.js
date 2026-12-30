'use strict';
const byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const picked = query.get('lang');
const pref = (navigator.languages || [navigator.language]).map(s => s.slice(0,2)).find(s => ['ko','ja'].includes(s));
const lang = ['ko','en','ja'].includes(picked) ? picked : /bot|crawl|spider|Yeti|Daum/i.test(navigator.userAgent) ? 'ko' : pref || 'en';
const col = ['ko','en','ja'].indexOf(lang);
const msg = (ko,en,ja) => [ko,en,ja][col];
const labels = msg(
  ['전체','구경·눈치','신남','당황','정색·퇴장','다정함','투명 짤'],
  ['All','Watching','Excited','Oops','Over it','Sweet','Stickers'],
  ['すべて','チラ見','うれしい','びっくり','もう無理','ほっこり','背景透過']
);
const grid = byId('grid'), viewer = byId('viewer'), motion = byId('motion');
const icon = document.querySelector('.bundle svg');
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
let selected = cards, current = 0;
const filters = [];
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
say('intro',msg('마음에 드는 짤을 눌러 크게 보고 저장하세요.','Pick a reaction to see it up close and save it.','好きなリアクションをタップして、拡大・保存できます。'));
say('pack',msg('GIF '+cards.length+'개 받기','Get all '+cards.length+' GIFs','GIF '+cards.length+'点を保存'));
say('credit',msg('투명 짤은 봄개구리 게임 캐릭터와 Google Flow로 만들었어요. 나머지는 봄개구리 AI 단편과 예고편에서 골랐어요.','Transparent stickers were made with SpringFrog game characters and Google Flow. Other clips are from our AI shorts and trailers.','背景透過スタンプはゲームのキャラクターとGoogle Flowで制作しました。ほかは春カエルのAIショートと予告編から選びました。'));
const isSticker = card => card[5] === true;
for (const a of document.querySelectorAll('nav a')) {
  const params = new URLSearchParams(query);
  params.set('lang',a.lang);
  a.href = '?' + params + location.hash;
  if (a.lang === lang) a.setAttribute('aria-current','page');
}
query.set('lang',lang);
byId('home').href = '../index.html?' + query + '#friends';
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
  video.poster = file(card,'jpg');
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
  const run = playing && !document.hidden && !viewer.open;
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
    if (item.isIntersecting) item.target.dataset.inView = 'yes';
    else delete item.target.dataset.inView;
  }
  sync();
});
function show(group) {
  observer.disconnect();
  for (const video of videos) video.pause();
  videos.clear();
  grid.replaceChildren();
  grid.classList.toggle('stickers',group === 6);
  selected = group === 6 ? cards.filter(isSticker) : group ? cards.filter(card => card[1] === group) : cards;
  filters.forEach((button,i) => button.setAttribute('aria-pressed',String(i === group)));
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
    label.append(create('small','',card[0].slice(0,2)),name);
    preview.onclick = label.onclick = () => openCard(i);
    bar.append(label,download(card,'gif',true));
    article.append(preview,bar);
    grid.append(article);
    observer.observe(video);
  });
}
function openCard(index) {
  current = (index + selected.length) % selected.length;
  const card = selected[current], [name,when] = caption(card);
  say('position',number(current+1) + ' / ' + number(selected.length));
  say('name',name);
  say('example',when);
  const video = clip(card);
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
labels.forEach((label,i) => {
  const count = i === 0 ? cards.length : i === 6 ? cards.filter(isSticker).length : 0;
  const button = create('button','',label + (count ? ' ' + count : ''));
  button.onclick = () => {
    show(i);
    if (location.protocol !== 'file:') {
      history.replaceState(null,'',location.pathname+location.search+(i===6?'#stickers':''));
      for (const a of document.querySelectorAll('nav a')) a.hash = location.hash;
    }
  };
  filters.push(button);
  byId('filters').append(button);
});
motion.onclick = () => { playing = !playing; motionLabel(); sync(); };
byId('prev').onclick = () => openCard(current-1);
byId('next').onclick = () => openCard(current+1);
byId('close').onclick = () => viewer.close();
viewer.onclose = () => { byId('theater').replaceChildren(); sync(); };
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
show(location.hash === '#stickers' ? 6 : 0);
const entry = selected.findIndex(card => '#'+card[0].slice(0,2) === location.hash);
if (entry >= 0) openCard(entry);
