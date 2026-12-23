(() => {
  const stores = document.getElementById('stores');
  const play = stores.querySelector('[data-platform="android"]');
  // 방문자의 기기에 맞는 스토어 단추를 맨 위에 두고, 다른 단추는 테두리만 있는 모양으로 바꾼다. PC에서는 둘을 같게 보인다.
  const device = /android/i.test(navigator.userAgent) ? 'android'
    : /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (device) {
    stores.prepend(stores.querySelector(`[data-platform="${device}"]`));
    stores.querySelector(`a[data-platform]:not([data-platform="${device}"])`).classList.replace('btn-solid', 'btn-line');
  }
  // SNS 링크의 utm_source(정해 둔 채널 이름만)를 Google Play에 넘겨 채널별 설치 수를 센다. 쿠키나 외부 서비스는 쓰지 않는다.
  const channel = new URLSearchParams(location.search).get('utm_source');
  if (/^(threads|x|youtube|tiktok|instagram|reddit)$/.test(channel || ''))
    play.href += '&referrer=' + encodeURIComponent(`utm_source=${channel}&utm_medium=social`);
})();
