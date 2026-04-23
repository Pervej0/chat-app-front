import { AuthProvider } from "@/contexts/AuthContext";
import { SocketProvider } from "@/contexts/SocketContext";
import { UsersProvider } from "@/contexts/UsersContext";
import { TabProvider } from "@/contexts/TabContext";
import { Toaster } from "sonner";
import "@/app/globals.css";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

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
                <div className="flex flex-col">
                  <DashboardHeader />
                  <main className="flex h-screen">
                    <DashboardSidebar />
                    <section className="flex-1 flex bg-surface overflow-hidden">
                      {children}
                    </section>
                  </main>
                </div>
              </TabProvider>
            </SocketProvider>
          </UsersProvider>
        </AuthProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
