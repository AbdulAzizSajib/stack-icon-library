import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk, Ubuntu } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import QueryProviders from "@/providers/QueryProvider";
// import { Toaster } from "@/components/ui/sonner";
import { SelectedIconsProvider } from "@/context/SelectedIconsContext";
import toast, { Toaster } from 'react-hot-toast';
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";

const spaceGroteskHeading = Space_Grotesk({subsets:['latin'],variable:'--font-heading'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: "AbdulAzizSajib", url: "https://abdulazizsajib.vercel.app/" }],
  creator: "AbdulAzizSajib",
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TITLE}`,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TITLE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "GaRcf7qB23NkwD6Cicd5crv37O8nB4lPhrKuseMW1rw",
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDE9E6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, ubuntu.variable, "font-sans", spaceGroteskHeading.variable)}
    >

    
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
         <SelectedIconsProvider>
          <QueryProviders>
          {children}
          {/* <Toaster position="top-right" richColors /> */}
            <Toaster  position="top-right"
  reverseOrder={false} />
        </QueryProviders>
         </SelectedIconsProvider>

        
        
    </body>
    </html>
  );
}
