import type { Metadata } from 'next';
import {basePath} from '@/lib/site-path';
import './globals.css';
export const metadata: Metadata = {title:'Vishant | Portfolio & Links',description:'Explore my portfolio, browse my code, and find the best places to reach me.',icons:{icon:basePath+'/crane-09c.png'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
