"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AdvisorInput } from "@/types/opportunity";

export const MAX_COMPARE = 3;
export const DEFAULT_PREFS: AdvisorInput = {
  education: "", skills: "", interests: "", currentLevel: "Beginner", careerGoal: "", category: "", budget: "", hoursPerWeek: "10",
};

interface Ctx {
  ready: boolean; saved: string[]; compare: string[]; prefs: AdvisorInput; hasPrefs: boolean;
  isSaved: (id: string) => boolean; toggleSaved: (id: string) => void;
  inCompare: (id: string) => boolean; toggleCompare: (id: string) => void; removeCompare: (id: string) => void; clearCompare: () => void;
  setPrefs: (p: AdvisorInput) => void;
}
const UserState = createContext<Ctx | null>(null);
export const useUserState = () => {
  const c = useContext(UserState);
  if (!c) throw new Error("useUserState must be used inside UserStateProvider");
  return c;
};

export function UserStateProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved, r1] = useLocalStorage<string[]>("spbd:saved:bd-courses-v1", []);
  const [compare, setCompare, r2] = useLocalStorage<string[]>("spbd:compare:bd-courses-v1", []);
  const [prefs, setPrefs, r3] = useLocalStorage<AdvisorInput>("spbd:prefs", DEFAULT_PREFS);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const say = useCallback((m: string) => { setNotice(m); clearTimeout(timer.current); timer.current = setTimeout(() => setNotice(""), 3500); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo<Ctx>(() => ({
    ready: r1 && r2 && r3, saved, compare, prefs, hasPrefs: !!(prefs.careerGoal && prefs.education),
    isSaved: (id) => saved.includes(id),
    toggleSaved: (id) => { const on = saved.includes(id); setSaved(on ? saved.filter((s) => s !== id) : [...saved, id]); say(on ? "Removed from saved" : "Saved"); },
    inCompare: (id) => compare.includes(id),
    toggleCompare: (id) => {
      if (compare.includes(id)) { setCompare(compare.filter((c) => c !== id)); return; }
      if (compare.length >= MAX_COMPARE) { say(`You can compare up to ${MAX_COMPARE} courses. Remove one first.`); return; }
      setCompare([...compare, id]); say("Added to compare");
    },
    removeCompare: (id) => setCompare(compare.filter((c) => c !== id)),
    clearCompare: () => setCompare([]),
    setPrefs,
  }), [saved, compare, prefs, r1, r2, r3, say, setSaved, setCompare, setPrefs]);

  return (
    <UserState.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {notice && <p className="rounded-full bg-navy px-4 py-2 text-sm text-white shadow-lg">{notice}</p>}
      </div>
    </UserState.Provider>
  );
}
