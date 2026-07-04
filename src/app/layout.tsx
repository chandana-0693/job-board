import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "TalentFlow | Premium Job Board Platform",
  description: "Discover job opportunities or post job openings, manage candidates, and hire top talent securely and seamlessly.",
  keywords: "jobs, hiring, recruitment, careers, developer jobs, design jobs, employer dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <AuthProvider>
          <Navbar />
          <main style={{ flex: 1, paddingBottom: "60px" }}>
            {children}
          </main>
          
          {/* Global Premium Footer */}
          <footer style={{
            borderTop: "1px solid var(--border)",
            padding: "32px 0",
            backgroundColor: "var(--bg-secondary)",
            color: "var(--text-secondary)",
            fontSize: "0.9rem"
          }}>
            <div className="container" style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "20px"
            }}>
              <div>
                <p style={{ fontWeight: 700, color: "#fff", marginBottom: "6px" }}>TalentFlow</p>
                <p>&copy; {new Date().getFullYear()} TalentFlow Inc. All rights reserved.</p>
              </div>
              <div style={{ display: "flex", gap: "24px" }}>
                <a href="/jobs">Browse Openings</a>
                <a href="/dashboard/emails">Notification Log</a>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
