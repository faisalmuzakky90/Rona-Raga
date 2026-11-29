import type { Metadata } from "next";
import "./globals.css";
import Head from "next/head";
import { StoreProvider } from "@/context/StoreContext";

export const metadata: Metadata = {
  title: "Rona Raga - Your Beauty, Your Way",
  description: "Temukan produk kecantikan terbaik yang sesuai dengan profil kecantikanmu. Beauty quiz, rekomendasi personal, dan lebih banyak lagi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />
        </Head>
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
