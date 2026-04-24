"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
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
  accessToken: string | null,
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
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
    try {
      const response = await authFetch(
        `${API_BASE_URL}/api/v1/users/profile`,
        { method: "GET" },
        token,
      );

      if (response.ok) {
        const json = await response.json();
        return json.data || json;
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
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
        if (profileData && storedAccessToken) {
          setUser(profileData);
        } else {
          const storedUser = localStorage.getItem("user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }

          // Handle Refresh Token
          if (storedRefreshToken) {
            const refreshResponse = await fetch(
              `${API_BASE_URL}/api/v1/auth/refresh`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken: storedRefreshToken }),
              },
            );

            if (refreshResponse.ok) {
              const json = await refreshResponse.json();
              const data = json.data || json;
              const newAccessToken = data.accessToken || data.token;
              setAccessToken(newAccessToken);
              localStorage.setItem("accessToken", newAccessToken || "");

              const profileData = await fetchProfile(newAccessToken);
              if (profileData) {
                setUser(profileData);
              } else {
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                  setUser(JSON.parse(storedUser));
                }
              }
            } else {
              localStorage.removeItem("accessToken");
              localStorage.removeItem("refreshToken");
              localStorage.removeItem("user");
              setAccessToken(null);
              setRefreshToken(null);
              setUser(null);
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
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const json = await response.json();
    const data = json.data || json;
    const token = data.accessToken || data.token;
    const refresh = data.refreshToken;
    const userData = data.user;

    setAccessToken(token);
    setRefreshToken(refresh);
    localStorage.setItem("accessToken", token || "");
    if (refresh) {
      localStorage.setItem("refreshToken", refresh);
    }

    if (userData) {
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      const profileData = await fetchProfile(token);
      if (profileData) {
        setUser(profileData);
        localStorage.setItem("user", JSON.stringify(profileData));
      }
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

    const json = await response.json();
    const data = json.data || json;
    const token = data.accessToken || data.token;
    const refresh = data.refreshToken;
    const userData = data.user;

    setAccessToken(token);
    setRefreshToken(refresh);
    localStorage.setItem("accessToken", token || "");
    if (refresh) {
      localStorage.setItem("refreshToken", refresh);
    }

    if (userData) {
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      const profileData = await fetchProfile(token);
      if (profileData) {
        setUser(profileData);
        localStorage.setItem("user", JSON.stringify(profileData));
      }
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
      accessToken,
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
      accessToken,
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
    setIsLoading(true);
    setUser(null);
    setAccessToken(null); // ✅ REQUIRED
    setRefreshToken(null); // ✅ REQUIRED

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    setIsLoading(false);
    router.replace("/login"); // keep this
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
