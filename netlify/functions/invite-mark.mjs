import { readFileSync } from 'node:fs'
import { handle } from '../../lib/invite.mjs'

const logo = readFileSync('static/AppIcon.png')
export const config = {path: '/invite/logo.png'}
export default async request => handle(request, logo)
