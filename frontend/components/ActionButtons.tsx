"use client";
import { Bookmark, BookmarkCheck, Check, Plus, Scale } from "lucide-react";
import { useUserState } from "./UserStateProvider";
import { cx } from "@/lib/format";

export function SaveButton({ id, title, full }: { id: string; title: string; full?: boolean }) {
  const { isSaved, toggleSaved } = useUserState();
  const on = isSaved(id);
  const Icon = on ? BookmarkCheck : Bookmark;
  return (
    <button type="button" onClick={() => toggleSaved(id)} aria-pressed={on} aria-label={`${on ? "Remove bookmark for" : "Save course"} ${title}`}
      className={cx("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors duration-150", full ? "w-full px-4 py-2.5" : "px-3 py-1.5",
        on ? "border-primary/20 bg-primary-soft text-primary-dark" : "border-border bg-white hover:border-border-strong hover:bg-slate-50")}>
      <Icon className="h-4 w-4" aria-hidden />{on ? "Saved" : "Save"}
    </button>
  );
}

export function CompareButton({ id, title, full }: { id: string; title: string; full?: boolean }) {
  const { inCompare, toggleCompare } = useUserState();
  const on = inCompare(id);
  const Icon = on ? Check : Plus;
  return (
    <button type="button" onClick={() => toggleCompare(id)} aria-pressed={on} aria-label={`${on ? "Remove from compare:" : "Add course to compare:"} ${title}`}
      className={cx("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors duration-150", full ? "w-full px-4 py-2.5" : "px-3 py-1.5",
        on ? "border-accent/20 bg-accent-soft text-accent-dark" : "border-border bg-white hover:border-border-strong hover:bg-slate-50")}>
      {full ? <Scale className="h-4 w-4" aria-hidden /> : <Icon className="h-4 w-4" aria-hidden />}{on ? "In compare" : "Compare"}
    </button>
  );
}
