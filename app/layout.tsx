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
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <nav
          style={{
            padding: "12px 20px",
            borderBottom: "1px solid #ddd",
            display: "flex",
            gap: 16,
          }}
        >
          <a href="/">Home</a>
          <a href="/timeline">Timeline</a>
          <a href="/stays">Stays</a>
          <a href="/plans">Plans</a>
        </nav>

        <main style={{ padding: 20 }}>{children}</main>
      </body>
    </html>
  );
}
