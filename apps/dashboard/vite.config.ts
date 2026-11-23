import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ContentSchema } from '../../packages/core/src/schema'

const file = fileURLToPath(new URL('../../packages/core/content/site.json', import.meta.url))
const uploads = fileURLToPath(new URL('../site/public/uploads/', import.meta.url))
const okExt = /\.(webp|png|jpe?g|avif|pdf)$/i
const LIMIT = 15e6

// DEV-ONLY persistence until the Supabase adapter exists: content -> site.json, media -> apps/site/public/uploads.
const studioApi = (): Plugin => ({
  name: 'studio-api',
  configureServer(server) {
    const q = (url?: string) => new URL(url ?? '', 'http://x').searchParams
    server.middlewares.use('/api/content', (req, res) => {
      if (req.method !== 'POST') { res.statusCode = 405; res.end(); return }
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        let json: unknown
        try { json = JSON.parse(body) } catch { res.statusCode = 400; res.end('invalid JSON'); return }
        const r = ContentSchema.safeParse(json)
        if (!r.success) { res.statusCode = 422; res.end(r.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ')); return }
        writeFileSync(file, JSON.stringify(r.data, null, 1)); res.end('ok')
      })
    })
    server.middlewares.use('/api/media', (req, res) => {
      mkdirSync(uploads, { recursive: true })
      if (req.method === 'GET') {
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify(readdirSync(uploads).filter((f) => okExt.test(f)).map((f) => ({ name: f, url: `/uploads/${f}`, size: statSync(uploads + f).size }))))
      } else if (req.method === 'DELETE') {
        const n = basename(q(req.url).get('name') ?? '')
        if (okExt.test(n)) rmSync(uploads + n, { force: true })
        res.end('ok')
      } else { res.statusCode = 405; res.end() }
    })
    server.middlewares.use('/api/upload', (req, res) => {
      if (req.method !== 'POST') { res.statusCode = 405; res.end(); return }
      const n = basename(q(req.url).get('name') ?? '').replace(/[^\w.-]+/g, '_')
      if (!okExt.test(n)) { res.statusCode = 415; res.end('Unsupported file type (webp, png, jpg, avif, pdf)'); return }
      const chunks: Buffer[] = []; let size = 0
      req.on('data', (c: Buffer) => { size += c.length; if (size <= LIMIT) chunks.push(c) })
      req.on('end', () => {
        if (size > LIMIT) { res.statusCode = 413; res.end('File too large (15MB max)'); return }
        mkdirSync(uploads, { recursive: true }); writeFileSync(uploads + n, Buffer.concat(chunks))
        res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ url: `/uploads/${n}` }))
      })
    })
  },
})
export default defineConfig({ plugins: [react(), studioApi()], envDir: '../../', envPrefix: ['VITE_', 'NEXT_PUBLIC_'], server: { port: 5174 } })
