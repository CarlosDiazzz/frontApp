import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "frontApp",
  description: "Administración de usuarios",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
