import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:{default:'CasaYatra Tours & Travels',template:'%s | CasaYatra'},description:'Explore, experience and travel together with CasaYatra Tours & Travels.',icons:{icon:'/branding/logo.webp'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
