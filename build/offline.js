import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export function offline() {
  let publicDir

  return {
    name: 'wrap-wrangler-offline',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const manifest = readFileSync(resolve(publicDir, 'manifest.webmanifest'), 'utf8')
        const publicAssets = new Set([
          'manifest.webmanifest',
          'favicon.ico',
          ...[16, 32, 120, 152, 167, 180].map(size => `icons/icon-${size}x${size}.png`),
          ...JSON.parse(manifest).icons.map(icon => icon.src.replace(/^\//, '')),
        ])
        const files = [...Object.keys(bundle).filter(file => !file.endsWith('.map')), ...publicAssets].sort()
        const worker = readFileSync(new URL('./service-worker.js', import.meta.url), 'utf8')
        const hash = createHash('sha256').update(worker)
        for (const file of files) {
          const output = bundle[file]
          const content = output?.type === 'chunk' ? output.code : output?.source
          hash.update(file).update(content ?? readFileSync(resolve(publicDir, file)))
        }

        this.emitFile({
          type: 'asset',
          fileName: 'service-worker.js',
          source: `const BUILD = ${JSON.stringify(hash.digest('hex'))};\n`
            + `const FILES = ${JSON.stringify(files.map(file => `/${file}`))};\n`
            + worker,
        })
      },
    },
  }
}
