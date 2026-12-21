(() => {
  const form = document.forms['springfrog-launch'];
  const fields = document.getElementById('alertFields');
  const status = document.getElementById('formStatus');
  const stores = [...form.querySelectorAll('.store')];
  // Netlify가 폼을 인식한 배포에서만 신청 정보를 보낸다.
  const connected = !!form.querySelector('input[name="form-name"][value="springfrog-launch"]');
  const device = /android/i.test(navigator.userAgent) ? 'android'
    : /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : '';
  if (device) form.elements.platform.value = device;
  // SNS 링크의 utm_source(정해 둔 채널 이름만)를 신청서에 같이 남긴다. 쿠키나 외부 서비스는 쓰지 않는다.
  const channel = new URLSearchParams(location.search).get('utm_source');
  if (/^(threads|x|youtube|tiktok|instagram|reddit)$/.test(channel || '')) form.elements.channel.value = channel;

  function update() {
    const platform = form.elements.platform.value;
    const store = stores.find(link => link.dataset.platform === platform && link.dataset.live === 'true');
    stores.forEach(link => { link.hidden = link !== store; });
    fields.hidden = !!store;
    fields.disabled = !!store || !connected;
    status.hidden = !!store || connected;
    if (!connected) status.textContent = '지금은 신청을 받을 수 없어요. 잠시 후 다시 방문해 주세요.';
  }
  form.elements.platform.forEach(input => input.addEventListener('change', update));
  if (stores.some(link => link.dataset.live === 'true')) {
    document.getElementById('appTitle').textContent = '봄개구리 앱';
    document.getElementById('appIntro').textContent = '기기를 선택해 스토어와 출시 정보를 확인하세요.';
    document.querySelectorAll('a[href="#app"]').forEach(link => { link.textContent = '봄개구리 앱 보기'; });
  }
  form.addEventListener('submit', event => {
    if (fields.disabled || !form.elements.platform.value) event.preventDefault();
    else form.querySelector('button').disabled = true;
  });
  window.addEventListener('pageshow', () => {
    form.querySelector('button').disabled = false;
    update();
  });
  update();
})();
