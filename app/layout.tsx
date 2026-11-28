import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import CookieNotice from "./components/CookieNotice";
import MiniCart from "./components/MiniCart";
import WhatsAppButton from "./components/WhatsAppButton";
import MetaPixel from "./components/MetaPixel";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.senornova.com.co"),
  title: {
    default: "Señor Nova | Tienda online en Cali",
    template: "%s | Señor Nova",
  },
  description:
    "Compra productos para el hogar, piñatería, cacharrería y motos en Señor Nova, tienda online en Cali, Colombia.",
  applicationName: "Señor Nova",
  keywords: [
    "Señor Nova",
    "NOVA",
    "tienda online Cali",
    "productos para el hogar",
    "piñatería",
    "cacharrería",
    "accesorios para motos",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "/",
    siteName: "Señor Nova",
    title: "Señor Nova | Tienda online en Cali",
    description: "Productos para el hogar, piñatería, cacharrería y motos en Cali, Colombia.",
    images: [
      {
        url: "/hero-products.webp",
        width: 900,
        height: 1350,
        alt: "Productos disponibles en Señor Nova",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Señor Nova | Tienda online en Cali",
    description: "Productos para el hogar, piñatería, cacharrería y motos en Cali, Colombia.",
    images: ["/hero-products.webp"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Señor Nova",
    alternateName: "NOVA",
    url: "https://www.senornova.com.co",
    logo: "https://www.senornova.com.co/icon.png",
    description:
      "Tienda online de productos para el hogar, piñatería, cacharrería y motos en Cali, Colombia.",
    areaServed: { "@type": "Country", name: "Colombia" },
  };

  return (
    <html lang="es">
      <body
        className="min-h-full flex flex-col antialiased"
        style={{
          fontFamily: geistSans.style.fontFamily,
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados) }}
        />
        <CartProvider>
          {children}
          <MiniCart />
          <WhatsAppButton />
          <CookieNotice />
        </CartProvider>
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
      </body>
    </html>
  );
}
