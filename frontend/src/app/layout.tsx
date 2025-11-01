import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevCentral - Unified Developer Ecosystem",
  description: "A complete developer ecosystem with code management, AI assistance, code reviews, project tracking, and idea collaboration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
