import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login - Khelbo",
  description: "Sign in to your Khelbo account",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
