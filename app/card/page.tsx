import React from "react";

export default function AuthSplitScreen() {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-gray-50">
      {/* Left: Form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="mt-2 text-sm text-gray-500">
              Sign in to continue to your dashboard
            </p>
          </div>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="mt-1 w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="mt-1 w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-black focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-black text-white font-medium hover:opacity-90 transition"
            >
              Sign In
            </button>
          </form>

          <p className="text-sm text-center text-gray-500">
            Don’t have an account?{" "}
            <span className="text-black font-medium cursor-pointer">
              Sign up
            </span>
          </p>
        </div>
      </div>

      {/* Right: Visual Panel */}
      <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-700 text-white p-10">
        <div className="max-w-md space-y-6">
          <div className="w-full h-64 bg-white/10 rounded-2xl flex items-center justify-center">
            <span className="text-sm opacity-70">
              Product Screenshot / Illustration
            </span>
          </div>

          <div>
            <h3 className="text-2xl font-semibold">Your product headline</h3>
            <p className="mt-2 text-sm opacity-80">
              A short description explaining the value of your product. Keep it
              concise and visually aligned with your brand tone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
