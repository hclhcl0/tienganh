import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "New Round Up 2 – Học Tiếng Anh Cùng Bé 🌟",
  description: "Ứng dụng học tiếng Anh tương tác theo giáo trình New Round Up 2 dành cho trẻ em",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
