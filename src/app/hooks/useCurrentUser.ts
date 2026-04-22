"use client";
import { useEffect, useState } from "react";

export function useCurrentUser() {
  const [user, setUser] = useState<{ userId: string; roleId: string; organizationId: string } | null>(null);

  useEffect(() => {
    async function fetchUser() {
      const res = await fetch("http://localhost:5271/api/auth/me", {
        credentials: "include", // ensures cookies are sent
      });
      if (res.ok) {
        setUser(await res.json());
      }
    }
    fetchUser();
  }, []);

  return user;
}
