import { create } from "zustand";
import { Profile } from "@/types/database.types";
import { supabase } from "@/lib/supabase";

interface UserState {
  profile: Profile | null;
  isLoading: boolean;
  error: string | null;
  fetchProfile: (userId: string) => Promise<void>;
  updateProfile: (userId: string, updates: Partial<Profile>) => Promise<{ error: string | null }>;
  clearProfile: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  isLoading: false,
  error: null,

  fetchProfile: async (userId) => {
    set({ isLoading: true, error: null });
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if (error) {
      set({ isLoading: false, error: error.message });
      return;
    }
    set({ profile: data as Profile, isLoading: false });
  },

  updateProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();
    if (error) {
      return { error: error.message };
    }
    set({ profile: data as Profile });
    return { error: null };
  },

  clearProfile: () => set({ profile: null, error: null })
}));
