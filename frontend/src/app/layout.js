import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "SkyFare AI",
  description: "Predict flight ticket prices with machine learning",
};

// Server Component; only AuthProvider and Navbar are Client Components
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main className="container">{children}</main>
          <footer className="footer">SkyFare AI · Web Engineering & AI semester project</footer>
        </AuthProvider>
      </body>
    </html>
  );
}
