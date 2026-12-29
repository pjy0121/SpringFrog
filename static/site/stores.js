(() => {
  const stores = document.getElementById('stores');
  const play = stores.querySelector('[data-platform="android"]');
  // 영어와 일본어로 볼 때는 한국어 배지 대신 글 단추를 쓴다. 두 회사의 다른 언어 배지 그림은 아직 받지 않았다.
  const lang = document.documentElement.lang;
  if (lang !== 'ko')
    for (const link of stores.querySelectorAll('a[data-platform]')) { link.className = 'btn btn-solid store-text'; link.textContent = link.dataset[lang]; }
  // 휴대폰에서는 그 기기의 스토어 배지만 보이고, 다른 스토어는 글 링크로 바꾼다. PC에서는 배지 둘을 그대로 보인다.
  const device = /android/i.test(navigator.userAgent) ? 'android'
    : /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (device) {
    stores.prepend(stores.querySelector(`[data-platform="${device}"]`));
    const other = stores.querySelector(`a[data-platform]:not([data-platform="${device}"])`);
    other.className = 'other-store';
    other.textContent = lang === 'ko' ? other.dataset.text : other.dataset[lang + 'Text'];
  }
  // 홍보 링크에 붙은 채널(utm_source), 종류(utm_medium), 글 이름(utm_campaign)을 Google Play에 넘겨 어느 글에서 온 설치인지 센다. 쿠키나 외부 서비스는 쓰지 않는다.
  const query = new URLSearchParams(location.search);
  const tag = (name, other) => /^[a-z0-9_-]{1,40}$/.test(query.get(name) || '') ? query.get(name) : other;
  const channel = tag('utm_source', ''), post = tag('utm_campaign', '');
  if (channel)
    play.href += '&referrer=' + encodeURIComponent(`utm_source=${channel}&utm_medium=${tag('utm_medium', 'social')}${post && `&utm_campaign=${post}`}`);
  // 제목 글꼴이 늦게 오면 첫 화면이 짧아져 SNS 링크로 온 #app 제목이 메뉴에 가린다. 글꼴이 온 뒤 자리를 다시 맞춘다.
  if (location.hash === '#app') {
    let moved = false;
    for (const type of ['touchstart', 'wheel', 'keydown', 'mousedown'])
      addEventListener(type, () => { moved = true; }, { once: true, passive: true });
    document.fonts.load('1em Maplestory').then(() => {
      if (!moved) document.getElementById('app').scrollIntoView();
    });
  }
})();
