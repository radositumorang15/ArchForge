export type AppThemeMode = "light" | "dark" | "system";

export interface EditorPreferences {
  appTheme: AppThemeMode;
  editorTheme: "dark" | "light";
  editorFontSize: number;
  contrastMode: "faithful" | "aa";
  dailyGoalMinutes: number;
}

const PREFS_KEY = "archforge_user_prefs_v1";
export const THEME_KEY = "archforge_theme_v1";

export const DEFAULT_PREFS: EditorPreferences = {
  appTheme: "light",
  editorTheme: "dark",
  editorFontSize: 13,
  contrastMode: "faithful",
  dailyGoalMinutes: 45,
};

export function resolveDarkMode(mode: AppThemeMode): boolean {
  if (mode === "dark") return true;
  if (mode === "light") return false;
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function applyAppTheme(mode: AppThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_KEY, mode);
    const isDark = resolveDarkMode(mode);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.dataset.theme = mode;
    window.dispatchEvent(new CustomEvent("archforge:theme-changed", { detail: { mode, isDark } }));
  } catch {
    // ignore storage errors
  }
}

export function loadAppTheme(): AppThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === "dark" || raw === "light" || raw === "system") return raw;
  } catch {
    // ignore
  }
  return "light";
}

export function loadEditorPreferences(): EditorPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    const appTheme = loadAppTheme();
    if (!raw) return { ...DEFAULT_PREFS, appTheme };
    const parsed = JSON.parse(raw);
    return {
      appTheme:
        parsed.appTheme === "dark" || parsed.appTheme === "light" || parsed.appTheme === "system"
          ? parsed.appTheme
          : appTheme,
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
    applyAppTheme(prefs.appTheme);
    window.dispatchEvent(new CustomEvent("archforge:prefs-changed", { detail: prefs }));
  } catch {
    // ignore storage errors
  }
}
