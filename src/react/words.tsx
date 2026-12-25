"use client";

// The kit's own words ("Cancel", "Close", "Nothing matches."), set once for a
// page in another language. A prop on a component still wins; what neither
// says stays English. Render it once around the app, beside DirectionProvider:
//
//   <WordsProvider words={{ cancel: "انصراف", close: "بستن" }}>{children}</WordsProvider>

import { createContext, useContext, useMemo, type ReactNode } from "react";

export const ENGLISH = {
  cancel: "Cancel",
  confirm: "Confirm",
  close: "Close",
  clear: "Clear",
  hide: "Hide",
  search: "Search…",
  noMatch: "Nothing matches.",
  view: "View",
  table: "Table",
  cards: "Cards",
  name: "Name",
  actions: "Actions",
  sections: "Sections",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  dateAndTime: "Date and time",
  time: "Time",
  copyThisLink: "Copy this link",
  link: "Link",
  done: "Done",
  choose: "Choose…",
  pickADate: "Pick a date",
};
export type KitWords = typeof ENGLISH;

const Words = createContext<KitWords>(ENGLISH);

export function WordsProvider({ words, children }: { words: Partial<KitWords>; children: ReactNode }) {
  const all = useMemo(() => ({ ...ENGLISH, ...words }), [words]);
  return <Words.Provider value={all}>{children}</Words.Provider>;
}

export const useWords = () => useContext(Words);
