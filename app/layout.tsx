import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOBHY BS | Coiffure et barbier pour hommes",
  description: "Mobhy Beauty and Shop : style, élégance et confiance.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
