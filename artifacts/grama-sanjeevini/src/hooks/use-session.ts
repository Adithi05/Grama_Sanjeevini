import { useState } from "react";
import type { PharmacistSession } from "@workspace/api-client-react";

export function useSession() {
  const [session, setSessionState] = useState<PharmacistSession | null>(() => {
    try {
      const stored = localStorage.getItem("gs_session");
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return null;
  });

  const login = (s: PharmacistSession) => {
    setSessionState(s);
    localStorage.setItem("gs_session", JSON.stringify(s));
  };

  const logout = () => {
    setSessionState(null);
    localStorage.removeItem("gs_session");
  };

  return { session, login, logout };
}
