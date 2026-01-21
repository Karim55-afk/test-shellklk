import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next Shell - Command Executor",
  description: "Secure command line interface for executing system commands",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
