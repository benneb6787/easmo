import type { Metadata } from "next";
import "./globals.css";
import { Theme } from "@radix-ui/themes";
export const metadata: Metadata = {
  title: "EASMO",
  description: "Customer Relationship, Made Simple.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {

  return (
    <html lang="ko" className="font-sans antialiased">
      <body className="flex min-h-screen flex-col">
        <Theme accentColor="green" grayColor="olive" radius="medium">
          {children}
        </Theme>
      </body>
    </html>
  );
}
