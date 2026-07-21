import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/components/QueryProvider";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Lumen Pergola · Design your bioclimatic pergola",
    template: "%s · Lumen Pergola",
  },
  description:
    "Configure a bioclimatic louvered-roof pergola in real-time 3D, see the price update live, and request a tailored quote.",
  openGraph: {
    title: "Lumen Pergola",
    description:
      "Design your bioclimatic pergola in 3D and get a live price.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <Header />
          <main>{children}</main>
        </QueryProvider>
      </body>
    </html>
  );
}
