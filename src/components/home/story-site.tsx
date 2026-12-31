"use client";
// What the home page's scroll story and its tap-to-try searches need from this site: its link, the market on screen and its click event.
import type { ComponentProps } from "react";
import { track } from "@/components/plans/plan-adapter";

export const StoryLink = (p: ComponentProps<"a">) => <a {...p} />;

/** The market the story is for. */
export function useStoryKey(only?: string): string {
  return only ?? "US";
}

/** Counted with the rest of the home page: story:step:2, story:open, story:try:1. */
export const storyEvent = (k: string) => track("home_moving", { k: `story:${k}` });
