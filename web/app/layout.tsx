import type { Metadata } from "next";
import "./globals.css";

import Header from "@/components/layout/MobileHeader";

export const metadata: Metadata = {
  title: "EASMO",
  description: "Customer Relationship, Made Simple.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className="font-sans antialiased"
    >
      <body className="min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
