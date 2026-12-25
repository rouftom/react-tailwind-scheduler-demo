import { createTokens, tokensToCssText } from '@rouftomb/core'

/** Themes offered by the demo: only the primary color changes. */
export const themes = {
  blue: { label: 'Blue', primary: '#2563eb', secondary: '#7c3aed' },
  violet: { label: 'Purple', primary: '#7c3aed', secondary: '#2563eb' },
  green: { label: 'Green', primary: '#16a34a', secondary: '#0d9488' },
  rose: { label: 'Pink', primary: '#e11d48', secondary: '#9f1239' }
}

/**
 * Dark palette: same roles as the light tokens, AA contrast on the
 * background and the surfaces. In dark mode the primary color is lightened so
 * it stays readable on `surface`.
 */
const darkColors = {
  background: '#0b1120',
  surface: '#111827',
  surfaceMuted: '#1e293b',
  border: '#334155',
  foreground: '#f1f5f9',
  foregroundMuted: '#94a3b8',
  primaryForeground: '#ffffff',
  focus: '#60a5fa',
  success: '#4ade80',
  successMuted: '#052e16',
  warning: '#fbbf24',
  warningMuted: '#3f2d0b',
  danger: '#f87171',
  dangerMuted: '#450a0a'
}

/**
 * Full tokens for the current theme.
 *
 * The demo hands them to `<ThemeProvider global>`: the Tailwind libraries only
 * read the `--rt-*` variables, so a single provider is enough to align
 * scheduler, uploader and webcam.
 */
export function createThemeTokens(name = 'blue', mode = 'light') {
  const theme = themes[name] ?? themes.blue

  return createTokens({
    color: {
      primary: theme.primary,
      secondary: theme.secondary,
      ...(mode === 'dark' ? darkColors : {})
    }
  })
}

/**
 * Applies the tokens before the first render (no flash of default colors).
 * `ThemeProvider` then takes over whenever the theme changes.
 */
export function applyTheme(name = 'blue', mode = 'light') {
  const css = tokensToCssText(createThemeTokens(name, mode))

  let style = document.getElementById('rt-tokens')

  if (!style) {
    style = document.createElement('style')
    style.id = 'rt-tokens'
    document.head.append(style)
  }

  style.textContent = css
  document.documentElement.style.colorScheme = mode
  document.documentElement.dataset.mode = mode
}
