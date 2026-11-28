import type { Metadata } from 'next'
import StudioClient from '../../components/StudioClient'
export const metadata: Metadata = { title: 'Admin Studio | Ahmed4k4', robots: { index: false, follow: false } }
export default function AdminPage(){ return <StudioClient/> }
