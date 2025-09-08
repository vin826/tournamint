import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TournaMint",
  description: "An esports tournament platform where users can join tournaments and administrators can manage them, featuring AI-powered name suggestions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-dark-bg text-dark-text font-sans">{children}</body>
    </html>
  );
}
