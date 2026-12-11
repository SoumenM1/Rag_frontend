import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocChat – ask your documents",
  description: "Upload your documents privately and get answers with verified quotes from the source.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
