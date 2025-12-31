"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { useRouter } from "next/navigation";

export type Role = "EMPLOYEE" | "HR" | "ADMIN";

type User = {
  userId: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
};

const AuthContext = createContext<{
  user: User | null;
  role: Role | null;
  loading: boolean;
}>({
  user: null,
  role: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const path = window.location.pathname;

    // 🚨 DO NOT RUN AUTH CHECK ON LOGIN / REGISTER PAGES
    if (path.startsWith("/auth")) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data);
        setRole(res.data.role);
      } catch {
        router.replace("/auth/login");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
