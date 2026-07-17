import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AnchorLoop MVP",
  description: "A student workload relief and consent-based warm handoff prototype.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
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
