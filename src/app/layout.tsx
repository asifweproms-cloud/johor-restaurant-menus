import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
const inter = Inter({ subsets:['latin'], variable:'--font-inter' });
const playfair = Playfair_Display({ subsets:['latin'], variable:'--font-playfair' });
export const metadata: Metadata = { title:'Restaurant Menus · Johor Bahru', description:'QR menus for Singgah Selalu, Bundoo Khan and Al Tarbouch, Johor Bahru.' };
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body className={`${inter.variable} ${playfair.variable} antialiased`}>{children}<Toaster/></body></html>;
}
