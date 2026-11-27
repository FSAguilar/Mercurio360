import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hermes | Ciencia conectada con el territorio",
  description: "Catálogo científico georreferenciado y colaborativo sobre mercurio en Bolivia.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
