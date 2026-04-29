import { AuthProvider } from "@/contexts/AuthContext";
import { SocketProvider } from "@/contexts/SocketContext";
import { UsersProvider } from "@/contexts/UsersContext";
import { TabProvider } from "@/contexts/TabContext";
import { Toaster } from "sonner";

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="font-sans antialiased">
      <body className="min-h-screen bg-background text-on-surface selection:bg-primary-container selection:text-on-primary-container">
        <AuthProvider>
          <UsersProvider>
            <SocketProvider>
              <TabProvider>
                {children}
              </TabProvider>
            </SocketProvider>
          </UsersProvider>
        </AuthProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
