import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dressshop-chi.vercel.app"),
  title: "Sunday Fit — Sunday comfort, every day.",
  description:
    "Relaxed, well-fitting everyday clothing with a classic look for Indian shoppers. Men's and women's casual wear.",
  icons: {
    icon: "/products/Vintage Sunday Fit Sun Logo.png",
    apple: "/products/Vintage Sunday Fit Sun Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F5F0E6] text-[#14213D] selection:bg-[#D95D24] selection:text-[#F5F0E6]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
