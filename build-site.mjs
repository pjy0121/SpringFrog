import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

// 기존 정적 주소는 유지하고 서버 코드와 개발용 파일은 공개 폴더에서 제외한다.
const files = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0')
for (const file of files) {
  if (!/^(?:(?:admin|reactions|static)\/|_headers$|README\.md$|[^/]+\.(?:html|txt|xml)$)/.test(file)) continue
  const dest = join('dist', file)
  mkdirSync(dirname(dest), {recursive: true})
  copyFileSync(file, dest)
}
