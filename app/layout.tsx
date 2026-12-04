import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CsAiAssistant } from "@/components/modules/CsAiAssistant";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { FavoriteModalProvider } from "@/components/shared/FavoriteModalContext";
import { cn } from "@/lib/utils";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "RoomaKita — Share the Marketplace, Not the Product.",
  description:
    "Platform properti terpercaya dengan peta kavling interaktif, legalitas SHM/HGB terverifikasi, dan peluang komisi terbaik untuk Anda.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        "overflow-x-hidden",
        "w-full",
        "max-w-full",
        "font-sans",
        plusJakartaSans.variable
      )}
    >
      <body
        suppressHydrationWarning
        className="min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-[#F4F9FE] text-[#0F172A] font-sans text-sm selection:bg-[#E6F5FC] selection:text-[#0091DA]"
      >
        <FavoriteModalProvider>
          {children}
          <MobileBottomNav />
          <CsAiAssistant />
        </FavoriteModalProvider>
      </body>
    </html>
  );
}
