import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import CatalogProvider from "@/components/CatalogProvider";
import ConsentGate from "@/components/ConsentGate";
import GamificationSync from "@/components/GamificationSync";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Lógica Gamificada", template: "%s · Lógica Gamificada" },
  description:
    "Plataforma web gamificada para o ensino de lógica de programação.",
  // Piloto da pesquisa: não aparecer em buscadores. Para publicar de vez, apague esta linha.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense
          fallback={
            <p
              role="status"
              className="p-8 text-center text-zinc-500 dark:text-zinc-400"
            >
              Carregando...
            </p>
          }
        >
          <a
            href="#conteudo"
            className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-white"
          >
            Pular para o conteúdo
          </a>
          <AuthProvider>
            <CatalogProvider>
              <Header />
              <GamificationSync />
              <main
                id="conteudo"
                tabIndex={-1}
                className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 outline-none"
              >
                <ConsentGate>{children}</ConsentGate>
              </main>
              <Footer />
              <BottomNav />
            </CatalogProvider>
          </AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
