import { Achievement, UserProfile } from "./types";

const ACHIEVEMENTS_KEY = "credentialflow_achievements";
const PROFILE_KEY = "credentialflow_profile";

export const storage = {
  getAchievements: (): Achievement[] => {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(ACHIEVEMENTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveAchievements: (achievements: Achievement[]) => {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
  },

  getProfile: (): UserProfile => {
    if (typeof window === "undefined") return { name: "Guest Student", email: "", bio: "Future Tech Professional" };
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : { name: "Guest Student", email: "", bio: "Future Tech Professional" };
  },

  saveProfile: (profile: UserProfile) => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  },
};