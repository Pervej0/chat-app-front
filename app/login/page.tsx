"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast, Toaster } from "sonner";
import AuthForm from "@/components/AuthForm";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();

  // useEffect(() => {
  //   if (isLoading) return;
  //   console.log(user);
  //   if (user?.id) {
  //     router.replace("/dashboard");
  //   }
  // }, [user, isLoading, router]);

  const handleLogin = async (data: { email: string; password: string }) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      router.replace("/dashboard");
    } catch (error) {
      toast.error("Login failed. Please check your credentials.");
      throw error;
    }
  };

  return (
    <>
      {/* Subtle Tonal Background Elements */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[50%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[40%] bg-secondary/5 blur-[100px] rounded-full" />
      </div>

      <main className="w-full max-w-275 mx-auto flex bg-surface-container-lowest rounded-none sm:rounded-xl editorial-shadow overflow-hidden min-h-screen sm:min-h-[700px]">
        {/* Left Side: Editorial Image & Messaging */}
        <section className="hidden lg:flex flex-1 relative bg-surface-container-low overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCteUGo97Bj4L7kKIdcuFHG65OMaGC4QA_Kb4ebpZDWsm_rpmBaYPxASj2eEm3YK_UVXgIL29kRNt_0BjUUZST0ruSBCpExAqtIc6zVq8_zKxp0Ae3BZ3IrNnuuMX1lrYgqSzb7y4gWoel6EpGWTrwknw4KvN-f7mWh2WwCTgS2AgrukcxrI2HY26-Gf9QCZY0wutvC0E_GMLEaaDiQkRl7kRx4qnaXtOzqgJxvr6-6l4Ba1T48dNVHqaBBcsDZ8MD0fGADON-G2HDn"
              alt="Abstract vibrant waves of orange and red liquid marble texture"
              fill
              className="object-cover mix-blend-multiply opacity-80"
            />
          </div>
          <div className="relative z-10 p-8 lg:p-16 flex flex-col justify-between h-full text-on-primary-fixed">
            <div>
              <h1 className="brand-text text-4xl lg:text-5xl mb-4 lg:mb-6 text-primary tracking-tighter">
                Kinetic
              </h1>
              <p className="text-2xl lg:text-3xl font-bold leading-tight max-w-md">
                Messaging at the speed of{" "}
                <span className="text-primary italic">thought</span>.
              </p>
            </div>
            <div className="flex items-center gap-3 lg:gap-4 bg-white/10 backdrop-blur-md p-4 lg:p-6 rounded-lg border border-white/20">
              <div className="h-10 w-10 lg:h-12 lg:w-12 rounded-full bg-primary flex items-center justify-center text-on-primary font-bold">
                K
              </div>
              <div>
                <p className="text-xs lg:text-sm font-semibold uppercase tracking-widest opacity-70">
                  Editorial Daily
                </p>
                <p className="font-bold text-sm lg:text-base">
                  Curating connections that matter.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Login Form */}
        <AuthForm mode="login" onSubmit={handleLogin} />
      </main>

      <Toaster />

      {/* Footer Links */}
      <footer className="fixed bottom-4 sm:bottom-8 left-0 w-full flex justify-center gap-4 sm:gap-8 text-on-surface-variant/50 text-xs uppercase tracking-widest pointer-events-none">
        <span className="pointer-events-auto hover:text-on-surface cursor-pointer transition-colors">
          Privacy Policy
        </span>
        <span className="pointer-events-auto hover:text-on-surface cursor-pointer transition-colors">
          Terms of Service
        </span>
        <span className="pointer-events-auto hover:text-on-surface cursor-pointer transition-colors">
          Support
        </span>
      </footer>
    </>
  );
}
