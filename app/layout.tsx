import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'EchoTrio — Your place. Your story. The world, invited.',description:'A beautiful website for your little corner of the world. Tell us your story with EchoTrio’s conversational hospitality studio.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body>{children}</body></html>;}
