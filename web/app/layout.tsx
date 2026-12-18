import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EASMO",
  description: "Customer Relationship, Made Simple.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
