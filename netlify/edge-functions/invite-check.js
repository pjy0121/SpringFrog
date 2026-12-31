// CDN에서 HEAD를 GET으로 바꾸기 전에 빈 응답을 돌려준다.
export const config = {path: '/invite/logo.png'}
export default async request => {
  if (request.method === 'HEAD') {
    return new Response(null, {headers: {
      'Cache-Control': 'private, no-store', 'Content-Type': 'image/png',
      'X-Robots-Tag': 'noindex, nofollow'
    }})
  }
}
