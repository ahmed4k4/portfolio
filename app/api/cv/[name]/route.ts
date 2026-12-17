import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse, after } from 'next/server'
import { cleanPath, describeCvFile } from '../../../../lib/analytics-core'
import { recordServerEvent } from '../../../../lib/analytics-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const allowed = new Set([
  'Ahmed-Adel-Fekry-Abdelkader-CV.pdf',
  'Ahmed-Adel-Fekry-Abdelkader-CV.docx',
  'Ahmed-Adel-Web-Developer-CV.pdf',
  'Ahmed-Adel-Web-Developer-CV.docx',
  'Ahmed-Adel-Embedded-Systems-CV.pdf',
  'Ahmed-Adel-Embedded-Systems-CV.docx',
])

export async function GET(request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params
  const q = new URL(request.url).searchParams
  // s = session id, p = page the click came from, c = traffic channel (added by the browser when the download button is pressed)
  const evt = (n: 'cv_download_success' | 'cv_download_failed') => after(() => recordServerEvent(request, { name: n, path: cleanPath(q.get('p') || '') || '/cv', sid: q.get('s'), channel: q.get('c'), props: { file: name, ...describeCvFile(name) } }))
  if (!allowed.has(name)) return NextResponse.json({ error: 'File not found' }, { status: 404 })
  try {
    const filePath = path.join(process.cwd(), 'public', 'cv', name)
    const bytes = await readFile(filePath)
    evt('cv_download_success')
    const inline = q.get('inline') === '1' && name.endsWith('.pdf')
    const docx = name.toLowerCase().endsWith('.docx')
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': docx ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'private, no-cache', // never cached by the CDN, so every real download reaches the counter,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    evt('cv_download_failed')
    return NextResponse.json({ error: 'CV file is not present in this deployment.' }, { status: 404 })
  }
}
