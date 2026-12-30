import { createElement, type ComponentType, type ReactElement } from "react";
import type { PagePreview } from "@/lib/page-preview";
import {
  AccountScreen,
  AdminQuestionsScreen,
  AdminUsersScreen,
  AskScreen,
  LoginScreen,
  ProfileAnsweredScreen,
  ProfileArticlesScreen,
  ProfileAskedScreen,
  ProfileScreen,
  ProfileTrackScreen,
  ProfileTutorialsScreen,
  WelcomeScreen,
} from "./account";
import {
  AboutScreen,
  ArticlesScreen,
  HomeScreen,
  QuestionsScreen,
  TrackScreen,
  TutorialsScreen,
} from "./lists";
import { ArticleScreen, LessonScreen, QuestionScreen } from "./readers";

/**
 * Which loading screen belongs to which page. Paths are written the way `app/` spells
 * them: a segment in brackets stands for any.
 *
 * This is all of them, for every page of the site: no route has a `loading.tsx`. Next.js
 * would show that one after ours, and React holds a page back for 300 ms once a loading
 * boundary of its own has been on screen: two loading screens on one click, and a third
 * of a second of the second one for nothing.
 *
 * Nothing here is part of the first load. It is one small script, fetched when the page
 * has nothing better to do (see NavigationPending).
 */
const SCREENS: Record<string, ComponentType<{ preview: PagePreview }>> = {
  "/": HomeScreen,
  "/about": AboutScreen,
  "/admin/questions": AdminQuestionsScreen,
  "/admin/users": AdminUsersScreen,
  "/articles": ArticlesScreen,
  "/articles/[slug]": ArticleScreen,
  "/ask": AskScreen,
  "/login": LoginScreen,
  "/me": AccountScreen,
  "/questions": QuestionsScreen,
  "/questions/[slug]": QuestionScreen,
  "/tutorials": TutorialsScreen,
  "/tutorials/[track]": TrackScreen,
  "/tutorials/[track]/[lesson]": LessonScreen,
  "/u/[username]": ProfileScreen,
  "/u/[username]/articles": ProfileArticlesScreen,
  "/u/[username]/questions/answered": ProfileAnsweredScreen,
  "/u/[username]/questions/asked": ProfileAskedScreen,
  "/u/[username]/tutorials": ProfileTutorialsScreen,
  "/u/[username]/tutorials/[track]": ProfileTrackScreen,
  "/welcome": WelcomeScreen,
};

const ROUTES = Object.entries(SCREENS).map(([pattern, screen]) => ({
  segments: segmentsOf(pattern),
  screen,
}));

function segmentsOf(path: string): string[] {
  return path.split("/").filter(Boolean);
}

/** The loading screen of the page at `path`, or null where there is no such page. */
export function loadingScreen(path: string, preview: PagePreview): ReactElement | null {
  const segments = segmentsOf(path);
  const route = ROUTES.find(
    (r) =>
      r.segments.length === segments.length &&
      r.segments.every((s, i) => s.startsWith("[") || s === segments[i]),
  );
  return route ? createElement(route.screen, { preview }) : null;
}
