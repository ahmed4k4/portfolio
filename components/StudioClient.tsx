'use client'
import './studio/styles.css'
import dynamic from 'next/dynamic'
const Studio = dynamic(() => import('./studio/App'), { ssr: false, loading: () => <div className="studio-root"><div className="login"><p>Loading Studio…</p></div></div> })
export default function StudioClient(){ return <div className="studio-root"><Studio/></div> }
