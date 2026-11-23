import { Briefcase, CircuitBoard, Code2, Cpu, Database, Globe, GraduationCap, Layers, Mail, Monitor, Network, Palette, Phone, Sparkles, Wrench, Wifi, type LucideIcon } from 'lucide-react'
import { siFacebook, siGithub, siInstagram, siTiktok, siWhatsapp } from 'simple-icons'

export const GROUP_ICON: Record<string, LucideIcon> = {
  'Embedded Systems': Cpu,
  Programming: Code2,
  'Web Development': Globe,
  'Backend & Databases': Database,
  'Communication Protocols': Network,
  'Hardware Design & Tools': CircuitBoard,
}
export const SERVICE_ICON: Record<string, LucideIcon> = { web: Globe, embedded: Cpu, hardware: CircuitBoard, iot: Wifi }
export { Briefcase, GraduationCap, Sparkles }

const Brand = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={d} /></svg>

export function LinkIcon({ url }: { url: string }) {
  const u = url.toLowerCase()
  if (u.includes('github.com')) return <Brand d={siGithub.path} />
  if (u.includes('instagram.com')) return <Brand d={siInstagram.path} />
  if (u.includes('tiktok.com')) return <Brand d={siTiktok.path} />
  if (u.includes('facebook.com')) return <Brand d={siFacebook.path} />
  if (u.includes('wa.me') || u.includes('whatsapp')) return <Brand d={siWhatsapp.path} />
  if (u.startsWith('mailto:')) return <Mail size={18} strokeWidth={1.75} />
  if (u.startsWith('tel:')) return <Phone size={18} strokeWidth={1.75} />
  return <Globe size={18} strokeWidth={1.75} />
}
