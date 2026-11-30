import { createContext, useContext, useMemo } from "react";
import { useStore } from "../services/storage";
import {
  adminsStore,
  sessionStore,
  currentAdmin,
  signIn,
  signUp,
  signOut,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const session = useStore(sessionStore);
  const admins = useStore(adminsStore);

  const value = useMemo(
    () => ({
      admin: currentAdmin(session, admins),
      admins,
      hasAdmins: admins.length > 0,
      signIn,
      signUp,
      signOut,
    }),
    [session, admins]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
