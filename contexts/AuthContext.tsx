"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  deleteProfile: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = "http://localhost:8080";

// Helper function for authenticated API requests
async function authFetch(
  url: string,
  options: RequestInit = {},
  accessToken: string | null
) {
  const headers = {
    ...options.headers,
    Authorization: `Bearer ${accessToken}`,
  };

  const response = await fetch(url, { ...options, headers });
  return response;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchProfile = async (token: string) => {
    const response = await authFetch(
      `${API_BASE_URL}/api/v1/users/profile`,
      { method: "GET" },
      token
    );

    if (response.ok) {
      const data = await response.json();
      return data;
    }
    return null;
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedAccessToken = localStorage.getItem("accessToken");
      const storedRefreshToken = localStorage.getItem("refreshToken");

      if (storedAccessToken) {
        setAccessToken(storedAccessToken);
        setRefreshToken(storedRefreshToken);

        const profileData = await fetchProfile(storedAccessToken);
        if (profileData) {
          setUser(profileData);
        } else {
          // Token might be expired, try refresh
          if (storedRefreshToken) {
            const refreshResponse = await fetch(
              `${API_BASE_URL}/api/v1/auth/refresh`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken: storedRefreshToken }),
              }
            );

            if (refreshResponse.ok) {
              const data = await refreshResponse.json();
              const newAccessToken = data.accessToken || data.token;
              setAccessToken(newAccessToken);
              localStorage.setItem("accessToken", newAccessToken || "");

              const profileData = await fetchProfile(newAccessToken);
              if (profileData) {
                setUser(profileData);
              }
            } else {
              localStorage.removeItem("accessToken");
              localStorage.removeItem("refreshToken");
              localStorage.removeItem("user");
              setAccessToken(null);
              setRefreshToken(null);
            }
          } else {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("user");
            setAccessToken(null);
            setRefreshToken(null);
          }
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const data = await response.json();
    const token = data.accessToken || data.token;
    const refresh = data.refreshToken;

    setAccessToken(token);
    setRefreshToken(refresh);
    localStorage.setItem("accessToken", token || "");
    if (refresh) {
      localStorage.setItem("refreshToken", refresh);
    }

    // Fetch full profile after login
    const profileData = await fetchProfile(token);
    if (profileData) {
      setUser(profileData);
      localStorage.setItem("user", JSON.stringify(profileData));
    }
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Registration failed");
    }

    const data = await response.json();
    const token = data.accessToken || data.token;
    const refresh = data.refreshToken;

    setAccessToken(token);
    setRefreshToken(refresh);
    localStorage.setItem("accessToken", token || "");
    if (refresh) {
      localStorage.setItem("refreshToken", refresh);
    }

    // Fetch full profile after registration
    const profileData = await fetchProfile(token);
    if (profileData) {
      setUser(profileData);
      localStorage.setItem("user", JSON.stringify(profileData));
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!accessToken) throw new Error("Not authenticated");

    const response = await authFetch(
      `${API_BASE_URL}/api/v1/users/profile`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
      accessToken
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Profile update failed");
    }

    const updatedProfile = await response.json();
    setUser(updatedProfile);
    localStorage.setItem("user", JSON.stringify(updatedProfile));
  };

  const deleteProfile = async () => {
    if (!accessToken) throw new Error("Not authenticated");

    const response = await authFetch(
      `${API_BASE_URL}/api/v1/users/profile`,
      { method: "DELETE" },
      accessToken
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Profile deletion failed");
    }

    logout();
  };

  const refreshProfile = async () => {
    if (!accessToken) return;

    const profileData = await fetchProfile(accessToken);
    if (profileData) {
      setUser(profileData);
      localStorage.setItem("user", JSON.stringify(profileData));
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        deleteProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
