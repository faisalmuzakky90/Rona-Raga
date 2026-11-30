import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import ScaleRoot from "@/components/ScaleRoot";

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
      <body>
        <ScaleRoot />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}