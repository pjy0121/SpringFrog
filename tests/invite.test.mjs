import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { handle, purge } from '../lib/invite.mjs'

const {publicKey, privateKey} = generateKeyPairSync('ed25519')
const signed = text => sign(null, Buffer.from(text), privateKey).toString('base64url')
const week = 7 * 86400000
const now = Date.now()
const id = Math.floor((now + week) / 60000) + '-' + 'e'.repeat(32)
const url = 'https://site.invalid/?id=' + id + '&s=' + signed('logo:' + id)
const logo = Buffer.from('logo')
const image = () => new Request(url, {headers: {accept: 'image/png,image/*'}})

function fake() {
  const data = new Map()
  let writes = 0
  const db = {
    async setJSON(key, value, options) {
      if (options.onlyIfNew ? data.has(key) : data.get(key)?.etag !== options.onlyIfMatch) return
      data.set(key, {data: value, etag: String(++writes)})
    },
    async getWithMetadata(key) { return data.get(key) ?? null },
    async delete(key) { data.delete(key) },
    async list() {return {blobs: Array.from(data.keys(), key => ({key}))}}
  }
  const run = (request, time = now) => handle(request, logo, {key: publicKey, store: () => db, now: time})
  const admin = async (action, overrides = {}, clock = now) => {
    const res = await run(new Request(url, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({action, id, time: clock, signature: signed([action, id, clock].join(':')), ...overrides})
    }), clock)
    return (await res.json()).state
  }
  return {db, admin, run, count: () => writes}
}

test('미리보기·HEAD·중복 요청·재시도·철회', async () => {
  const {admin, run, count} = fake()
  const r = await run(image())
  assert.equal(await r.text(), 'logo')
  assert.match(r.headers.get('Cache-Control'), /no-store/)
  assert.equal(await admin('status'), 'inactive')
  assert.equal(await admin('arm'), 'unknown')
  await run(new Request(url, {method:'HEAD'}))
  await run(new Request(url + 'a', {headers:{accept:'image/png'}}))
  await run(new Request(url, {headers:{accept:'*/*'}}))
  await run(new Request(url, {headers:{accept:'image/avif,image/webp,*/*'}}))
  await run(new Request(url, {headers:{accept:'text/html,image/png'}}))
  await run(new Request(url, {headers:{accept:'image/png', 'sec-purpose':'prefetch'}}))
  await run(new Request(url, {headers:{accept:'text/html,image/webp', 'sec-fetch-dest':'document'}}))
  assert.equal(await admin('status'), 'unknown')
  await Promise.all([run(image()), run(image())])
  await run(image())
  assert.equal(await admin('arm'), 'loaded')
  assert.equal(count(), 2)
  assert.equal(await admin('stop'), 'inactive')
  await run(image())
  assert.equal(await admin('status'), 'inactive')
})

test('메일 이미지 프록시와 이미지 표시 요청', async () => {
  for (const headers of [{'user-agent':'GoogleImageProxy'}, {'sec-fetch-dest':'image'}]) {
    const {admin,run} = fake()
    await admin('arm')
    await run(new Request(url, {headers}))
    assert.equal(await admin('status'), 'loaded')
  }
})

test('로고 주소만으로는 관리 불가, 위조·오래된 요청 거부', async () => {
  const {admin, count, run} = fake()
  assert.equal(await admin('arm', {signature: signed('logo:' + id)}), 'denied')
  assert.equal(await admin('arm', {action: 'stop'}), 'denied')
  const time = now - 150000
  assert.equal(await admin('arm', {time, signature: signed(['arm',id,time].join(':'))}), 'denied')
  assert.equal((await run(new Request(url, {method:'POST', body:'{}'}))).status, 400)
  assert.equal(count(), 0)
})

test('기한이 지나면 먼저 차단하고 다음 정리 때 지운다', async () => {
  const {admin, db, count, run} = fake()
  await admin('arm')
  await purge(db, now)
  assert.equal(await admin('status'), 'unknown')
  await run(image(), now + week)
  assert.equal(await admin('status', {}, now + week), 'expired')
  assert.equal(count(), 1)
  await purge(db, now + week)
  assert.equal((await db.list()).blobs.length, 0)
})
