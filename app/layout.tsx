import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import { QuizProvider } from "@/context/QuizContext";
import { WSProvider } from "@/context/WSContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI MC",
  description: "AI-powered Master of Ceremonies",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="dark">
      <body className={`${inter.className} antialiased`}>
        <AppProvider>
          <QuizProvider>
            {/* WSProvider inside both AppProvider and QuizProvider so it can
                dispatch to both contexts */}
            <WSProvider>{children}</WSProvider>
          </QuizProvider>
        </AppProvider>
      </body>
    </html>
  );
}
