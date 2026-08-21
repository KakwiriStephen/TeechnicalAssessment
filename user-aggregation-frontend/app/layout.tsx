import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "User profile",
  description: "Aggregated user profile, posts, and todos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
