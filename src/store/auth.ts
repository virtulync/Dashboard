import { create } from "zustand";
import { persist } from "zustand/middleware";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
};

type AuthState = {
  user: User | null;
  initialized: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, "name" | "avatar" | "role">>) => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      initialized: false,
      setUser: (user) => set({ user, initialized: true }),
      logout: async () => {
        await auth.signOut();
        set({ user: null });
      },
      updateProfile: (patch) => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, ...patch } });
      },
    }),
    { 
      name: "virtulync.auth",
      partialize: (state) => ({ user: state.user }), // Only persist user
    }
  )
);

// Sync Firebase Auth state with Zustand
onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser) {
    useAuth.getState().setUser({
      id: firebaseUser.uid,
      name: firebaseUser.displayName || "User",
      email: firebaseUser.email || "",
      avatar: firebaseUser.photoURL || undefined,
      role: "Member", // Default role
    });
  } else {
    useAuth.getState().setUser(null);
  }
});

