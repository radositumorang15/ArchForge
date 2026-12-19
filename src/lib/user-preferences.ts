export interface EditorPreferences {
  editorTheme: "dark" | "light";
  editorFontSize: number;
  contrastMode: "faithful" | "aa";
  dailyGoalMinutes: number;
}

const PREFS_KEY = "archforge_user_prefs_v1";

export const DEFAULT_PREFS: EditorPreferences = {
  editorTheme: "dark",
  editorFontSize: 13,
  contrastMode: "faithful",
  dailyGoalMinutes: 45,
};

export function loadEditorPreferences(): EditorPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      editorTheme: parsed.editorTheme === "light" ? "light" : "dark",
      editorFontSize:
        typeof parsed.editorFontSize === "number" && parsed.editorFontSize >= 11 && parsed.editorFontSize <= 20
          ? parsed.editorFontSize
          : 13,
      contrastMode: parsed.contrastMode === "aa" ? "aa" : "faithful",
      dailyGoalMinutes:
        typeof parsed.dailyGoalMinutes === "number" && parsed.dailyGoalMinutes >= 10 && parsed.dailyGoalMinutes <= 300
          ? parsed.dailyGoalMinutes
          : 45,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveEditorPreferences(prefs: EditorPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    document.documentElement.dataset.contrast = prefs.contrastMode;
    window.dispatchEvent(new CustomEvent("archforge:prefs-changed", { detail: prefs }));
  } catch {
    // ignore storage errors
  }
}
