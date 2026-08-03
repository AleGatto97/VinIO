import "./globals.css";

export const metadata = {
  title: "VinIO - Selezione Vini Alessio Gatto",
  description: "La cantina privata di Alessio Gatto",
};

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <body>
        <div className="bg-vignette"></div>
        {children}
      </body>
    </html>
  );
}
