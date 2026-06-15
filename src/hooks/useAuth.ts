import { useAuthStore } from "@/stores/authStore";

export function useAuth() {
  const session = useAuthStore((s) => s.session);
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const signUp = useAuthStore((s) => s.signUp);
  const signIn = useAuthStore((s) => s.signIn);
  const signOut = useAuthStore((s) => s.signOut);
  const sendPasswordReset = useAuthStore((s) => s.sendPasswordReset);
  const updatePassword = useAuthStore((s) => s.updatePassword);

  return {
    session,
    user,
    isAuthenticated: !!session,
    isInitialized,
    isLoading,
    error,
    signUp,
    signIn,
    signOut,
    sendPasswordReset,
    updatePassword
  };
}
