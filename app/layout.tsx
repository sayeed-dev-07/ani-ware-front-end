import type { Metadata } from "next";
import { Cabin, Geist, Geist_Mono, Syne } from "next/font/google";
import "./globals.css";
import { TransitionProvider } from "@/providers/TransitionProvider";
import Navbar from "@/components/shared/navbar/Navbar";
import { Suspense } from "react";
import PreLoader from "@/utils/PreLoader";
import SmoothScroll from "@/providers/SmoothScroll";
import QueryProvider from "@/providers/QueryProvider";
import Footer from "@/components/footer/Footer";
import AuthProvider from "@/providers/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});
const cabin = Cabin({
  variable: "--font-cabin",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AniWear",
  description: "E-commerce Site For Selling Products Online",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${cabin.variable} ${syne.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            if (sessionStorage.getItem('aniwear_preloader_shown')) {
              document.documentElement.classList.add('preloader-done');
            }
          } catch (e) {}
        `,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-cabin">
        <QueryProvider>
          <AuthProvider>
            <SmoothScroll>
              <PreLoader />
              <TransitionProvider>
                <Suspense fallback={null}>
                  <Navbar />
                </Suspense>
                <main className="flex-1">{children}</main>
                <Suspense fallback={null}>
                  <Footer />
                </Suspense>
              </TransitionProvider>
            </SmoothScroll>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}