import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/shared/CartProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "AgriConnect | Multi-Vendor Agricultural Marketplace",
    template: "%s | AgriConnect",
  },
  description: "Connecting producers, empowering businesses, simplifying commerce.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <CartProvider>{children}</CartProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}