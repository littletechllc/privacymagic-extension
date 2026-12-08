import { execFileSync } from 'node:child_process'

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

git('fetch', 'origin', '--tags')

const tags = new Set(
  git('tag', '--list', 'v*')
    .split('\n')
    .filter(tag => /^v\d+\.\d+\.\d+$/.test(tag)),
)

const requested = process.argv[2]
let next: string
if (requested) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(requested)
  if (!match) {
    console.error(`Expected a version like v0.1.22, got ${requested}`)
    process.exit(1)
  }
  next = `v${match[1]}.${match[2]}.${match[3]}`
} else {
  const versions = [...tags]
    .map(tag => {
      const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag)!
      return [Number(match[1]), Number(match[2]), Number(match[3])] as const
    })
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
  if (versions.length === 0) {
    console.error('No vX.Y.Z tags found')
    process.exit(1)
  }
  const latest = versions[versions.length - 1]
  next = `v${latest[0]}.${latest[1]}.${latest[2] + 1}`
}

if (tags.has(next)) {
  console.error(`${next} already exists`)
  process.exit(1)
}

git('tag', next)
git('push', 'origin', next)
console.log(next)
