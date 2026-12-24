/**
 * Centralized Design System Tokens (JS Reference)
 * Mirrors the CSS custom properties in src/index.css so components
 * and future data visualizations share one source of truth.
 */
export const COLORS = {
  canvas: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  borderSubtle: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#0F766E',
  primaryHover: '#115E59',
  primaryTint: '#F0FDFA',
  status: {
    success: '#15803D',
    warning: '#B45309',
    danger: '#B91C1C',
    info: '#0369A1',
  },
};

export const TYPOGRAPHY = {
  fontSans: '"Plus Jakarta Sans", system-ui, sans-serif',
  fontMono: '"IBM Plex Mono", ui-monospace, monospace',
};

export const SPACING = {
  pageMaxWidth: '1280px',
  headerHeight: '64px',
  cardPadding: '1.5rem',
  sectionGap: '2rem',
};

export const BREAKPOINTS = {
  mobile: 640,
  tablet: 900,
  desktop: 1024,
  wide: 1280,
};
