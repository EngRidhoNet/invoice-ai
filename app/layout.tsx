import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invoice AI - Intelligent Document Processing",
  description: "Transform invoice documents into business-ready data with client-side OCR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

