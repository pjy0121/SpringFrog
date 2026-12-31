import { createPublicKey, verify } from 'node:crypto'
import { getStore } from '@netlify/blobs'

const publicKey = createPublicKey({
  format: 'der', type: 'spki',
  key: Buffer.from('MCowBQYDK2VwAyEAD4Xqk6pmOJi/OzPmqo1avfAoL/vhFUSpc8XcRTaZEWQ=', 'base64')
})
const week = 7 * 24 * 60 * 60 * 1000
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' }
const result = (state, status = 200) => Response.json({state}, {status, headers})
const storage = () => getStore({ name: 'invite-signals-v1', consistency: 'strong' })

// ID 앞부분은 만료 시각(분), 뒷부분은 메일 한 통마다 다른 난수다.
function valid(id, now) {
  if (typeof id !== 'string' || !/^\d{8}-[a-f0-9]{32}$/.test(id)) return false
  const remaining = Number(id.slice(0, 8)) * 60000 - now
  return remaining > 0 && remaining <= week + 120000
}

function signed(key, text, signature) {
  return typeof signature === 'string' && /^[A-Za-z0-9_-]{86}$/.test(signature)
    && verify(null, Buffer.from(text), key, Buffer.from(signature, 'base64url'))
}

// CDN이 HEAD를 GET으로 전달하기도 한다. 일반 주소 검사와 명시적 미리 읽기는 제외한다.
// 일부 메일 앱은 이미지 요청임을 표시하지 않아 신호가 없을 수 있다.
function imageRequest({method, headers}) {
  const dest = headers.get('sec-fetch-dest')
  if (method !== 'GET' || (dest && dest !== 'image')) return false
  if (['purpose','sec-purpose'].some(key => /prefetch|preview/i.test(headers.get(key)))) return false
  // 중간 서버가 일반 요청에도 이미지 형식을 덧붙일 수 있어, 웹 문서와 일반 와일드카드 요청은 보수적으로 거른다.
  const accept = headers.get('accept') || ''
  const wantsPNG = /^image\//i.test(accept) && /(?:^|,)\s*image\/(?:png|\*)\s*(?:;|,|$)/i.test(accept)
    && !/(?:text\/html|\*\/\*)/i.test(accept)
  return dest === 'image' || wantsPNG
    || /\bGoogleImageProxy\b/i.test(headers.get('user-agent'))
}

export async function handle(request, logo, {store = storage, key = publicKey, now = Date.now()} = {}) {
  if (request.method === 'GET' || request.method === 'HEAD') {
    const query = new URL(request.url).searchParams
    const id = query.get('id')
    if (imageRequest(request) && valid(id, now) && signed(key, 'logo:' + id, query.get('s'))) {
      try {
        const db = store()
        const entry = await db.getWithMetadata(id, {type: 'json'})
        // 작성 중인 메일이나 철회된 메일의 로고 요청으로 새 기록을 만들지 않는다.
        if (entry?.data === false && entry.etag) {
          await db.setJSON(id, true, {onlyIfMatch: entry.etag})
        }
      } catch {
        console.error('초대장 로고 상태 저장 실패')
      }
    }
    return new Response(request.method === 'GET' ? logo : null, {
      headers: {...headers, 'Content-Type': 'image/png', 'X-Content-Type-Options': 'nosniff'}
    })
  }
  if (request.method !== 'POST') return result('method', 405)
  if (request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length')) > 512) return result('invalid', 400)
  const {action, id, time, signature} = await request.json().catch(() => null) || {}
  if (!['arm', 'status', 'stop'].includes(action) || typeof id !== 'string' ||
      !Number.isSafeInteger(time) || Math.abs(now - time) > 120000 ||
      !signed(key, [action, id, time].join(':'), signature)) return result('denied', 403)
  if (!valid(id, now)) return result('expired', 410)
  try {
    const db = store()
    if (action === 'stop') {
      await db.delete(id)
      return result('inactive')
    }
    // 동일한 발송의 재시도는 먼저 들어온 신호를 덮어쓰지 않는다.
    if (action === 'arm') await db.setJSON(id, false, {onlyIfNew: true})
    const record = await db.getWithMetadata(id, {type: 'json'})
    return result(record === null ? 'inactive' : record.data === true ? 'loaded' : 'unknown')
  } catch {
    return result('unavailable', 503)
  }
}

export async function purge(db = storage(), now = Date.now()) {
  const {blobs} = await db.list()
  for (const {key} of blobs) {
    if (!valid(key, now)) await db.delete(key)
  }
}
