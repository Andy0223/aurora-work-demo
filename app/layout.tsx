import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AURORA Work Demo",
  description: "AI-driven optimization and resource automation demo for research and innovation operations."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
