import "./globals.css";

export const metadata = {
  title: "VinIO - Selezione Vini Alessio Gatto",
  description: "La cantina privata di Alessio Gatto",
  applicationName: "VinIO",
  appleWebApp: {
    capable: true,
    title: "VinIO",
    statusBarStyle: "black",
  },
};

export const viewport = {
  themeColor: "#0f0d0d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
