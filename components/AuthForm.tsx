"use client";

import { useState } from "react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

interface AuthFormProps {
  mode: "login" | "register";
  onSubmit?: (data: {
    email: string;
    password: string;
    name?: string;
  }) => void | Promise<void>;
}

export default function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.({ email, password, name });
  };

  return (
    <section className="flex-1 flex flex-col justify-center px-8 sm:px-16 md:px-24 py-12">
      <div className="mb-10">
        <h2 className="text-display-sm font-extrabold text-on-surface leading-none mb-2">
          {mode === "login" ? "Sign In" : "Create Account"}
        </h2>
        <p className="text-on-surface-variant text-sm">
          {mode === "login"
            ? "Welcome back to the flow."
            : "Join the conversation today."}
        </p>
      </div>

      {/* Social Logins */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <button
          type="button"
          className="flex items-center justify-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 rounded-full bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container-high transition-all active:scale-95 text-sm sm:text-base"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="currentColor"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="currentColor"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              fill="currentColor"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="currentColor"
            />
          </svg>
          <span className="text-sm">Google</span>
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 rounded-full bg-surface-container-low text-on-surface font-semibold hover:bg-surface-container-high transition-all active:scale-95 text-sm sm:text-base"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.96.95-2.04 1.44-3.23 1.44-1.22 0-2.31-.48-3.26-1.44-.94-.95-1.42-2.04-1.42-3.27 0-1.22.48-2.32 1.44-3.28.95-.95 2.03-1.42 3.25-1.42 1.23 0 2.31.47 3.25 1.42.96.96 1.44 2.06 1.44 3.28 0 1.23-.48 2.32-1.47 3.27zm-2.86-13.88c-.62 0-1.12-.22-1.5-.66-.38-.44-.57-.99-.57-1.63 0-.66.22-1.22.65-1.66.44-.44 1.01-.66 1.68-.66.63 0 1.15.22 1.54.67.39.45.58 1.01.58 1.68 0 .64-.22 1.19-.66 1.63-.44.44-1.02.63-1.72.63z" />
          </svg>
          <span className="text-sm">Apple</span>
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center mb-6 sm:mb-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-surface-container-high" />
        </div>
        <span className="relative bg-surface-container-lowest px-4 text-xs uppercase tracking-widest text-on-surface-variant">
          Or Continue With
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {mode === "register" && (
          <div className="space-y-1.5">
            <label
              className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1"
              htmlFor="name"
            >
              Full Name
            </label>
            <input
              className="w-full text-black px-4 sm:px-6 py-3 sm:py-4 rounded-xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary/30 focus:bg-surface-container-lowest transition-all placeholder:text-outline-variant text-sm sm:text-base"
              id="name"
              placeholder="John Doe"
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1"
            htmlFor="email"
          >
            Email Address
          </label>
          <input
            className="w-full text-black px-4 sm:px-6 py-3 sm:py-4 rounded-xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary/30 focus:bg-surface-container-lowest transition-all placeholder:text-outline-variant text-sm sm:text-base"
            id="email"
            placeholder="name@company.com"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center px-1">
            <label
              className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
              htmlFor="password"
            >
              Password
            </label>
            {mode === "login" && (
              <a
                className="text-xs font-bold text-primary hover:text-primary-dim transition-colors"
                href="#"
              >
                Forgot?
              </a>
            )}
          </div>
          <div className="relative">
            <input
              className="w-full text-black px-4 sm:px-6 py-3 sm:py-4 rounded-xl bg-surface-container-low border-none focus:ring-2 focus:ring-primary/30 focus:bg-surface-container-lowest transition-all placeholder:text-outline-variant text-sm sm:text-base"
              id="password"
              placeholder="••••••••"
              required
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>

        {mode === "login" && (
          <div className="flex items-center gap-2 px-1">
            <input
              className="w-4 h-4 rounded text-primary focus:ring-primary border-surface-container-highest transition-all cursor-pointer"
              id="remember"
              type="checkbox"
            />
            <label
              className="text-sm text-on-surface-variant cursor-pointer select-none"
              htmlFor="remember"
            >
              Keep me logged in for 30 days
            </label>
          </div>
        )}

        <button
          className="w-full bg-primary text-on-primary font-bold text-base sm:text-lg py-4 sm:py-5 rounded-full hover:bg-primary-dim transition-all active:scale-[0.98] shadow-lg shadow-primary/20 mt-4 flex items-center justify-center gap-2"
          type="submit"
        >
          {mode === "login" ? "Sign In" : "Create Account"}
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

      <p className="text-center mt-12 text-sm text-on-surface-variant">
        {mode === "login" ? (
          <>
            Don&apos;t have an account yet?{" "}
            <a
              className="text-primary font-bold hover:underline underline-offset-4 ml-1"
              href="/register"
            >
              Create an account
            </a>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <a
              className="text-primary font-bold hover:underline underline-offset-4 ml-1"
              href="/login"
            >
              Sign in
            </a>
          </>
        )}
      </p>
    </section>
  );
}
