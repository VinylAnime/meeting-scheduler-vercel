import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Meeting Scheduler",
  description: "Free-hostable meeting scheduler with frontend and webhook API",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
