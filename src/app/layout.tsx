import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
const sans = Plus_Jakarta_Sans({ subsets:['latin'], weight:['400','500','600','700','800'], variable:'--font-sans-src' });
export const metadata: Metadata = { title:'Restaurant Menus · Johor Bahru', description:'QR menus for Singgah Selalu, Bundoo Khan and Al Tarbouch, Johor Bahru.' };
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body className={`${sans.variable} font-sans antialiased`}>{children}<Toaster/></body></html>;
}
