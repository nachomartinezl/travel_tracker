import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "Travel",
  description: "Travel timeline & stays",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/timeline">Timeline</Link>
          <Link href="/stays">Stays</Link>
          <Link href="/plans">Plans</Link>
        </nav>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
