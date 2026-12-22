export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];
/** localStorage key; registered in src/config/cookies.ts. Absent = follow the system setting. */
export const THEME_STORAGE_KEY = 'gpm-theme';
export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';
