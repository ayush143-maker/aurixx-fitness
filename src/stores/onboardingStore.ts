import { create } from "zustand";
import { Profile } from "@/types/database.types";

interface OnboardingDraft {
  full_name: string;
  date_of_birth: string;
  gender: Profile["gender"];
  height_cm: number | null;
  activity_level: Profile["activity_level"];
}

interface OnboardingState {
  draft: OnboardingDraft;
  setProfileInfo: (info: Pick<OnboardingDraft, "full_name" | "date_of_birth" | "gender" | "height_cm">) => void;
  setActivityLevel: (level: Profile["activity_level"]) => void;
  reset: () => void;
}

const initialDraft: OnboardingDraft = {
  full_name: "",
  date_of_birth: "",
  gender: null,
  height_cm: null,
  activity_level: null
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  draft: initialDraft,
  setProfileInfo: (info) => set((state) => ({ draft: { ...state.draft, ...info } })),
  setActivityLevel: (level) => set((state) => ({ draft: { ...state.draft, activity_level: level } })),
  reset: () => set({ draft: initialDraft })
}));
