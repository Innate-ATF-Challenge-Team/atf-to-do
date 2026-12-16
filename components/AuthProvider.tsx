"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { Loading } from "./Loading";

const AuthContext = createContext<User | null>(null);

/** The signed-in user. Only use inside <AuthGuard>, where it's never null. */
export function useUser(): User {
  const user = useContext(AuthContext);
  if (!user) throw new Error("useUser() called outside <AuthGuard>");
  return user;
}

const PUBLIC_ROUTES = ["/login", "/signup"];

/**
 * Waits for Firebase to restore the session, then keeps people on the right
 * side of the sign-in wall: signed-out visitors go to /login, signed-in users
 * are sent away from /login and /signup. This is for convenience only; the
 * Security Rules are what keep data private.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (user === undefined) return;
    if (!user && !isPublic) router.replace("/login");
    if (user && isPublic) router.replace("/");
  }, [user, isPublic, router]);

  if (user === undefined || (!user && !isPublic) || (user && isPublic)) return <Loading />;
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}
