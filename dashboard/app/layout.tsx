import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"ArphaxTrade | Research Terminal",description:"Private paper-trading research dashboard for Indian equities.",icons:{icon:"/arphaxtrade-logo.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
