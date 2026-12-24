import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

const MODULE_ID = 'virtual:image-sizes'
const RESOLVED_ID = `\0${MODULE_ID}`

type Size = [width: number, height: number]

/** PNG / JPEG のヘッダーから縦横サイズを読む（それ以外の形式は undefined） */
function readSize(buf: Buffer): Size | undefined {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)]
  }
  if (buf.length < 4 || buf.readUInt16BE(0) !== 0xffd8) return undefined

  let offset = 2
  while (offset + 9 < buf.length && buf[offset] === 0xff) {
    const marker = buf[offset + 1]
    // SOF0〜SOF15（DHT / JPG / DAC を除く）にサイズが入っている
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return [buf.readUInt16BE(offset + 7), buf.readUInt16BE(offset + 5)]
    }
    offset += 2 + buf.readUInt16BE(offset + 2)
  }
  return undefined
}

/** public/images/works の画像サイズを { '/images/works/x.jpg': [幅, 高さ] } として渡す */
export function imageSizes(): Plugin {
  let dir = ''
  return {
    name: 'image-sizes',
    configResolved(config) {
      dir = path.join(config.publicDir, 'images/works')
    },
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      const sizes: Record<string, Size> = {}
      for (const file of readdirSync(dir)) {
        if (!/\.(png|jpe?g)$/i.test(file)) continue
        const size = readSize(readFileSync(path.join(dir, file)))
        if (size) sizes[`/images/works/${file}`] = size
      }
      return `export default ${JSON.stringify(sizes)}`
    },
    configureServer(server) {
      // 開発中に画像を追加・差し替えたらサイズも読み直す
      server.watcher.on('all', (_event, file) => {
        if (!path.normalize(file).startsWith(path.normalize(dir))) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
      })
    },
  }
}
