import React, { createContext, useEffect, useState } from "react";

// Puter.js is loaded via CDN script tag in index.html and exposes window.puter
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    puter: any;
  }
}

interface User {
  username: string;
  email?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext, type AuthContextType };

/** Wait for puter.js CDN script to finish loading (window.puter becomes available) */
function waitForPuter(): Promise<typeof window.puter> {
  return new Promise((resolve) => {
    if (window.puter) {
      resolve(window.puter);
      return;
    }
    const interval = setInterval(() => {
      if (window.puter) {
        clearInterval(interval);
        resolve(window.puter);
      }
    }, 50);
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);

  // Initialize auth state once puter.js is ready
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const puter = await waitForPuter();
        const signed: boolean = await puter.auth.isSignedIn();
        if (signed) {
          const userData = await puter.auth.getUser();
          setUser(userData);
          setIsSignedIn(true);
        }
      } catch (error) {
        console.error("Failed to initialize auth:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async () => {
    try {
      setIsLoading(true);
      const puter = await waitForPuter();
      const userData = await puter.auth.signIn();
      setUser(userData);
      setIsSignedIn(true);
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      const puter = await waitForPuter();
      await puter.auth.signOut();
      setUser(null);
      setIsSignedIn(false);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isSignedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
