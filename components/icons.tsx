import { Bot, Briefcase, CircuitBoard, Code2, Cpu, Database, Facebook, Github, Globe, GraduationCap, Instagram, Mail, MessageCircle, Network, Phone, Sparkles, Wifi, type LucideIcon } from 'lucide-react'

export const GROUP_ICON: Record<string, LucideIcon> = {
  'Embedded Systems': Cpu,
  Programming: Code2,
  'Web Development': Globe,
  'Backend & Databases': Database,
  'Communication Protocols': Network,
  'Hardware Design & Tools': CircuitBoard,
  'System Integration': Network,
}
export const SERVICE_ICON: Record<string, LucideIcon> = { web: Globe, embedded: Cpu, hardware: CircuitBoard, iot: Wifi, robotics: Bot }
export { Briefcase, GraduationCap, Sparkles }

export function LinkIcon({ url }: { url: string }) {
  const u = url.toLowerCase()
  if (u.includes('github.com')) return <Github size={18} strokeWidth={1.75} />
  if (u.includes('instagram.com')) return <Instagram size={18} strokeWidth={1.75} />
  if (u.includes('facebook.com')) return <Facebook size={18} strokeWidth={1.75} />
  if (u.includes('tiktok.com') || u.includes('wa.me') || u.includes('whatsapp')) return <MessageCircle size={18} strokeWidth={1.75} />
  if (u.startsWith('mailto:')) return <Mail size={18} strokeWidth={1.75} />
  if (u.startsWith('tel:')) return <Phone size={18} strokeWidth={1.75} />
  return <Globe size={18} strokeWidth={1.75} />
}
