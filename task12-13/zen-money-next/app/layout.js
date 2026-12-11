
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata = {
  title: "Zen Money",
  description: "Personal finance tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <Navigation />
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
