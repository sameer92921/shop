import "@fontsource-variable/inter";
import "./globals.css";

export const metadata = {
  title: "Indian Ply Center",
  description: "Plywood, laminates and hardware in Bhatpar Rani. Prepare and print a shop invoice.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
