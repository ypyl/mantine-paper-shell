import { createTheme, defaultCssVariablesResolver } from '@mantine/core'
import type { CSSVariablesResolver } from '@mantine/core'

const fontFamily = "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif"

export const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
  fontFamily,
  fontFamilyMonospace: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
  headings: {
    fontFamily,
    fontWeight: '650',
  },
})

const darkPaperVariables = {
  '--paper-canvas': '#0e0f11',
  '--paper-sidebar': '#111214',
  '--paper-surface': '#17181b',
  '--paper-surface-hover': '#23262c',
  '--paper-border': '#2a2d34',
  '--paper-border-soft': '#22252b',
  '--paper-border-strong': '#3c414d',
  '--paper-text': '#e8eaf0',
  '--paper-muted': '#9499a5',
  '--paper-faint': '#6d7380',
  '--paper-accent': '#6b9bff',
  '--paper-accent-soft': 'rgb(107 155 255 / 14%)',
  '--paper-accent-border-soft': 'rgb(107 155 255 / 28%)',
  '--paper-accent-border': 'rgb(107 155 255 / 46%)',
  '--paper-accent-hover-bg': 'rgb(107 155 255 / 14%)',
  '--paper-selection': 'rgb(107 155 255 / 32%)',
  '--paper-header-bg': 'rgb(255 255 255 / 1.5%)',
  '--paper-hover-bg': 'rgb(255 255 255 / 4.5%)',
  '--paper-subtle-bg': 'rgb(255 255 255 / 2%)',
  '--paper-shadow': '0 18px 50px rgb(0 0 0 / 28%)',
  '--paper-overlay-shadow': '0 24px 80px rgb(0 0 0 / 55%)',
  '--paper-drawer-shadow': '20px 0 60px rgb(0 0 0 / 50%)',
  '--paper-backdrop': 'rgb(0 0 0 / 58%)',
}

const lightPaperVariables = {
  '--paper-canvas': '#eceef2',
  '--paper-sidebar': '#e7eaf0',
  '--paper-surface': '#ffffff',
  '--paper-surface-hover': '#e9edf4',
  '--paper-border': '#d7dce5',
  '--paper-border-soft': '#e8ebf1',
  '--paper-border-strong': '#aeb6c5',
  '--paper-text': '#171b22',
  '--paper-muted': '#586171',
  '--paper-faint': '#667080',
  '--paper-accent': '#2f63df',
  '--paper-accent-soft': 'rgb(47 99 223 / 10%)',
  '--paper-accent-border-soft': 'rgb(47 99 223 / 26%)',
  '--paper-accent-border': 'rgb(47 99 223 / 45%)',
  '--paper-accent-hover-bg': 'rgb(47 99 223 / 14%)',
  '--paper-selection': 'rgb(47 99 223 / 22%)',
  '--paper-header-bg': '#fbfcfe',
  '--paper-hover-bg': 'rgb(20 30 55 / 5%)',
  '--paper-subtle-bg': '#fafbfd',
  '--paper-shadow': '0 16px 40px rgb(31 43 70 / 10%), 0 2px 8px rgb(31 43 70 / 4%)',
  '--paper-overlay-shadow': '0 24px 70px rgb(31 43 70 / 28%)',
  '--paper-drawer-shadow': '16px 0 48px rgb(31 43 70 / 18%)',
  '--paper-backdrop': 'rgb(20 27 40 / 38%)',
}

/**
 * Adds the paper design tokens to Mantine's own CSS variables for each color
 * scheme. MantineProvider injects these, so CSS Modules never need scheme
 * selectors of their own.
 */
export const cssVariablesResolver: CSSVariablesResolver = (resolvedTheme) => {
  const defaults = defaultCssVariablesResolver(resolvedTheme)
  return {
    variables: defaults.variables,
    light: { ...defaults.light, ...lightPaperVariables },
    dark: { ...defaults.dark, ...darkPaperVariables },
  }
}
