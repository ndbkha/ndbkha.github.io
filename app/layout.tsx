import "@fontsource/archivo-black/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource-variable/geist/index.css";
import "lenis/dist/lenis.css";
import "./globals.css";
export const metadata = {
  title: "Nguyen Doan Bao Kha — Data Engineer",
  description:
    "Real-time data systems, IoT and interactive experiences by Bao Kha in Ho Chi Minh City.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
