import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
});

const siteUrl = "https://cardnews-two.vercel.app";
const siteName = "AI 카드뉴스 메이커";
const siteDescription = "인공지능으로 간편하게 카드뉴스를 제작하세요. 주제만 입력하면 AI가 자동으로 디자인과 콘텐츠를 생성합니다.";

export const metadata: Metadata = {
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  keywords: [
    "AI 카드뉴스",
    "카드뉴스 제작",
    "카드뉴스 생성기",
    "AI 디자인",
    "자동 카드뉴스",
    "SNS 콘텐츠",
    "인스타그램 카드뉴스",
    "블로그 카드뉴스",
  ],
  authors: [{ name: "AI Card Maker Team" }],
  creator: "AI Card Maker",
  publisher: "AI Card Maker",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    title: siteName,
    description: siteDescription,
    siteName: siteName,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AI 카드뉴스 메이커",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <head>
        <meta name="naver-site-verification" content="your-naver-verification-code" />
        <meta name="google-site-verification" content="your-google-verification-code" />
      </head>
      <body
        className={`${notoSansKR.variable} antialiased font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
