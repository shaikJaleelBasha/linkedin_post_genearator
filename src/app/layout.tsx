import type { Metadata } from "next";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "LinkedIn Content Studio — AI Generator & Automated Publishing",
  description:
    "Locally hosted AI-powered LinkedIn content creation, interactive PDF studio, and n8n publishing platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <AppStoreProvider>
          <AppShell>{children}</AppShell>
        </AppStoreProvider>
      </body>
    </html>
  );
}
