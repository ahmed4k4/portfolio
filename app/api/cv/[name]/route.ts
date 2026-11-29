import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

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

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params
  if (!allowed.has(name)) return NextResponse.json({ error: 'File not found' }, { status: 404 })
  try {
    const filePath = path.join(process.cwd(), 'public', 'cv', name)
    const bytes = await readFile(filePath)
    const docx = name.toLowerCase().endsWith('.docx')
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': docx ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
        'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json({ error: 'CV file is not present in this deployment.' }, { status: 404 })
  }
}
