"use client";

import { useState, useEffect } from "react";
import { Achievement, AchievementType } from "@/lib/types";
import { storage } from "@/lib/storage";

export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setAchievements(storage.getAchievements());
    setIsLoaded(true);
  }, []);

  const addAchievement = (type: AchievementType, data: any) => {
    const newAchievement: Achievement = {
      id: crypto.randomUUID(),
      type,
      data,
      createdAt: new Date().toISOString(),
    };
    const updated = [...achievements, newAchievement];
    setAchievements(updated);
    storage.saveAchievements(updated);
  };

  const updateAchievement = (id: string, data: any) => {
    const updated = achievements.map((a) => (a.id === id ? { ...a, data } : a));
    setAchievements(updated);
    storage.saveAchievements(updated);
  };

  const deleteAchievement = (id: string) => {
    const updated = achievements.filter((a) => a.id !== id);
    setAchievements(updated);
    storage.saveAchievements(updated);
  };

  return {
    achievements,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    isLoaded,
  };
}