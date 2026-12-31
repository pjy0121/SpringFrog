import { purge } from '../../lib/invite.mjs'

export const config = {schedule: '13 * * * *'}
export default async () => {
  await purge()
  return new Response(null, {status: 204})
}
