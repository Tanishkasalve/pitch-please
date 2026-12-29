import { ReactNode } from "react";
import "@fontsource/archivo-black/latin-400.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
export const metadata = {
  title: "Pitch Please! — The AI Startup Game",
  description: "Your idea. Their money. One crazy pitch.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
