"use client";

import { useMemo } from "react";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Firestore
} from "firebase/firestore";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { Achievement, AchievementType } from "@/lib/types";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

export function useAchievements() {
  const { user } = useUser();
  const db = useFirestore();

  const achievementsQuery = useMemo(() => {
    if (!db || !user) return null;

    return query(
      collection(db, "students", user.uid, "achievements"),
      orderBy("createdAt", "desc")
    );
  }, [db, user]);

  const {
    data: achievements,
    loading,
    error,
  } = useCollection<Achievement>(achievementsQuery);

  const addAchievement = (type: AchievementType, data: any) => {
    if (!db) {
      console.log("❌ Firestore DB not available");
      return;
    }

    if (!user) {
      console.log("❌ User not logged in");
      return;
    }

    console.log("🚀 Saving achievement...");
    console.log("User UID:", user.uid);
    console.log("Type:", type);
    console.log("Data:", data);

    const colRef = collection(
      db,
      "students",
      user.uid,
      "achievements"
    );

    const payload = {
      type,
      data,
      createdAt: new Date().toISOString(),
    };

    addDoc(colRef, payload)
      .then((docRef) => {
        console.log("✅ Saved successfully!");
        console.log("Document ID:", docRef.id);
      })
      .catch(async (serverError) => {
        console.error("❌ Firestore Save Error:", serverError);

        const permissionError = new FirestorePermissionError({
          path: colRef.path,
          operation: "create",
          requestResourceData: payload,
        } satisfies SecurityRuleContext);

        errorEmitter.emit("permission-error", permissionError);
      });
  };

  const updateAchievement = (id: string, data: any) => {
    if (!db || !user) return;

    const docRef = doc(
      db,
      "students",
      user.uid,
      "achievements",
      id
    );

    updateDoc(docRef, { data }).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: "update",
        requestResourceData: { data },
      } satisfies SecurityRuleContext);

      errorEmitter.emit("permission-error", permissionError);
    });
  };

  const deleteAchievement = (id: string) => {
    if (!db || !user) return;

    const docRef = doc(
      db,
      "students",
      user.uid,
      "achievements",
      id
    );

    deleteDoc(docRef).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: "delete",
      } satisfies SecurityRuleContext);

      errorEmitter.emit("permission-error", permissionError);
    });
  };

  return {
    achievements,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    isLoaded: !loading,
  };
}