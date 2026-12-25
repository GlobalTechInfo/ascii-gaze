import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ascii-gaze — ASCII video studio",
  description: "Turn any video into ASCII art in your browser and download it as GIF, MP4, WebM, or PNG.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
