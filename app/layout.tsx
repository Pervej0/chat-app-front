import { type Metadata } from "next";
import { AuthProvider } from "@/contexts/AuthContext";
import { SocketProvider } from "@/contexts/SocketContext";
import { UsersProvider } from "@/contexts/UsersContext";
import "@/app/globals.css";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Kinetic | Messaging at the speed of thought",
  description:
    "Join the conversation with Kinetic - modern chat for teams and individuals.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body>
        <Toaster position="top-right" richColors closeButton />

        <AuthProvider>
          <UsersProvider>
            <SocketProvider>{children}</SocketProvider>
          </UsersProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
