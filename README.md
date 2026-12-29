# 비 오는 날의 봄개구리 (SpringFrog in the Rain)

## 모바일 앱 받기

- SNS 공통 주소는 https://springfrog.netlify.app/#app 이다. `index.html`의 `#stores`에 App Store와 Google Play 배지가 있고, `static/site/stores.js`가 휴대폰에서는 그 기기의 스토어 배지만 남기고 다른 스토어는 글 링크로 바꾼다. PC에서는 배지 둘을 모두 보인다. 배지는 두 회사가 주는 공식 그림이다([Apple](https://toolbox.marketingtools.apple.com/app-store/), [Google](https://play.google.com/intl/en_us/badges/)). 두 회사의 규칙에 따라 그림을 고치지 않고, 둘을 함께 보일 때는 App Store를 앞에 두며 Google Play를 같거나 크게 둔다.
- 홍보 링크의 `utm_source`(채널이나 사이트 이름), `utm_medium`(없으면 `social`), `utm_campaign`(글이나 영상 이름)은 Google Play 링크의 `referrer`로 넘어간다. 영어 소문자, 숫자, `-`, `_`만 40자까지 받는다. 채널별 설치 수는 Play Console의 획득 보고서에서 본다. App Store에는 넘기지 않는다.
- 「한 판 체험」(`static/playable/index.html`)은 게임 저장소의 `marketing/playable-race/`에서 만든 `out/site.html`이다. 고칠 때는 그쪽에서 고치고 다시 만들어 복사한다.

## 언어와 게임 화면

- 한국어, 영어, 일본어의 글이 `index.html`에 나란히 들어 있다(`<span lang="ko">`, `<span lang="en">`, `<span lang="ja">`). 브라우저의 언어 목록에서 먼저 나오는 한국어나 일본어를 보이고, 둘 다 없으면 영어를 보인다. 맨 아래 링크나 `?lang=ko`, `?lang=en`, `?lang=ja`로 고를 수 있다. 검색 로봇은 늘 한국어로 본다. 글을 고칠 때는 세 언어를 함께 고친다. 일본어의 낱말은 게임의 번역을 따른다(春カエル, 足場, みんなで, ゴールデンフィーバー).
- 그림, 영상, 읽어 주는 말의 다른 언어판은 `data-en-src`, `data-ja-src`처럼 `src`, `poster`, `alt`, `label`, `title` 앞에 언어를 붙여 적는다.
- 영어와 일본어에서는 스토어 배지 대신 글 단추가 나온다. 두 회사의 그 언어 배지 그림을 받으면 바꾼다.
- 「게임 화면」의 네 장(`static/site/s-*.jpg`)은 스토어 그림에 쓴 게임 화면이다. 게임 저장소의 `marketing/play-store/captures/63/`(3번, 2번, 7번)과 `captures/65/`(경주)에서 가로 720으로 줄였다.
- 「실제 플레이 영상」(`static/trailer/play-ko.mp4`, `play-en.mp4`, `play-ja.mp4`)은 오너가 2026-12-28에 승인한 App Store 미리보기(`marketing/app-store/out/preview/`)에서 위아래 흐린 띠와 끝의 로고를 뺀 것이다.

## 개인정보처리방침이 옮겨졌습니다

2026년 10월 31일부터 적용되는 개인정보처리방침은 아래 주소에 있습니다.

- **개인정보처리방침**: https://springfrog-e2d6e.web.app/privacy
- **계정 삭제 요청**: https://springfrog-e2d6e.web.app/delete-account
- **문의**: springfrogintherain@gmail.com

이 저장소에 있던 방침(2024년 3월 5일 시행)은 위의 새 방침으로 대체되었습니다.

## The Privacy Policy has moved

The privacy policy for SpringFrog in the Rain, effective October 31, 2026, is at
https://springfrog-e2d6e.web.app/privacy.

To request account deletion, see https://springfrog-e2d6e.web.app/delete-account.
Contact: springfrogintherain@gmail.com
