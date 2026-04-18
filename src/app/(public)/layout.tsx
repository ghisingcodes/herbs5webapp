import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ErrorBoundary } from "../../components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // 🔹 짧고 선명한 제목
  title: "허브다섯메 - 허브 농장",
  // 🔹 네이버 권장 길이(짧고 핵심만)
  description:
    "서울 송파 허브다섯메, 직접 재배한 허브 화분·식용꽃·허브잎을 신선하게 제공하는 도매 쇼핑몰.",
  keywords:
    "허브다섯메, 허브 화분, 식용꽃, 허브 잎, 허브 농장, 허브 식물, 허브 식물 도매, 온라인 쇼핑몰, 허브 도매",
  authors: [{ name: "허브다섯메" }],
  creator: "허브다섯메",
  publisher: "허브다섯메",

  // 🔹 파비콘
  icons: {
    icon: [
      { url: "/h5.png", sizes: "32x32", type: "image/png" },
      { url: "/h5.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/h5.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/h5.png",
  },

  // 🔹 연락처 자동감지 비활성
  formatDetection: { email: false, address: false, telephone: false },

  // 🔹 도메인 정규화(필요 시 www → non-www 로 바꾸세요)
  metadataBase: new URL("https://www.herbfive.com"),
  alternates: {
    canonical: "/",
    languages: {
      "ko-KR": "/",
    },
  },

  // 🔹 로봇 허용 (noindex 방지)
  robots: {
    index: true,
    follow: true,
  },

  // 🔹 Open Graph
  openGraph: {
    title: "허브다섯메 - 허브 화분·식용꽃·허브잎 쇼핑몰",
    description:
      "서울 송파 허브다섯메, 직접 재배한 허브 화분·식용꽃·허브잎을 신선하게 제공하는 온라인 쇼핑몰.",
    url: "https://www.herbfive.com",
    siteName: "허브다섯메 도매 쇼핑몰",
    locale: "ko_KR",
    type: "website",
    images: [
      {
        url: "/h5.png", // metadataBase 기준으로 절대 URL 변환됨
        width: 1200,
        height: 630,
        alt: "허브다섯메 도매 쇼핑몰",
      },
    ],
  },

  // 🔹 Twitter 카드
  twitter: {
    card: "summary_large_image",
    title: "허브다섯메 - 허브 화분·식용꽃·허브잎 쇼핑몰",
    description:
      "서울 송파 허브다섯메, 직접 재배한 허브 화분·식용꽃·허브잎을 신선하게 제공하는 온라인 쇼핑몰.",
    images: ["/h5.png"],
  },

  // 🔹 네이버 소유 확인
  verification: {
    other: {
      "naver-site-verification":
        "ec0c7ecb8e8f12fbcce17d6d59fd5f61ec4db2d7",
    },
  },
};

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <ErrorBoundary>{children}</ErrorBoundary>
    </div>
  );
}
