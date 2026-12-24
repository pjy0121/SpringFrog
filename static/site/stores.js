(() => {
  const stores = document.getElementById('stores');
  const play = stores.querySelector('[data-platform="android"]');
  // 휴대폰에서는 그 기기의 스토어 배지만 보이고, 다른 스토어는 글 링크로 바꾼다. PC에서는 배지 둘을 그대로 보인다.
  const device = /android/i.test(navigator.userAgent) ? 'android'
    : /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (device) {
    stores.prepend(stores.querySelector(`[data-platform="${device}"]`));
    const other = stores.querySelector(`a[data-platform]:not([data-platform="${device}"])`);
    other.className = 'other-store';
    other.textContent = other.dataset.text;
  }
  // SNS 링크의 utm_source(정해 둔 채널 이름만)를 Google Play에 넘겨 채널별 설치 수를 센다. 쿠키나 외부 서비스는 쓰지 않는다.
  const channel = new URLSearchParams(location.search).get('utm_source');
  if (/^(threads|x|youtube|tiktok|instagram|reddit)$/.test(channel || ''))
    play.href += '&referrer=' + encodeURIComponent(`utm_source=${channel}&utm_medium=social`);
})();
